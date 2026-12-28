package com.stillness.detox.audio

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import com.stillness.detox.model.AmbientSound
import com.stillness.detox.model.BreathPhase
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

/**
 * Real-time native Android AudioTrack PCM synthesizer for Stillness.
 * Generates zero-asset Rain, Forest wind, and 2.5 Hz Binaural delta waves,
 * with smooth breath-synchronized envelope shaping.
 */
class CalmAudioEngine {

    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)
    private var playJob: Job? = null
    private var activeSound: AmbientSound = AmbientSound.SILENCE

    @Volatile
    private var targetMasterGain: Float = 0f

    @Volatile
    private var targetBreathGain: Float = 1f

    @Volatile
    private var holdDampen: Boolean = false

    fun play(sound: AmbientSound) {
        if (sound == AmbientSound.SILENCE) {
            stop(fadeOut = true)
            return
        }
        if (activeSound == sound && playJob?.isActive == true) {
            targetMasterGain = 1f
            return
        }
        stop(fadeOut = false)
        activeSound = sound
        targetMasterGain = 1f

        playJob = scope.launch {
            val sampleRate = 44100
            val minBufBytes = AudioTrack.getMinBufferSize(
                sampleRate,
                AudioFormat.CHANNEL_OUT_STEREO,
                AudioFormat.ENCODING_PCM_16BIT
            ).coerceAtLeast(4096)

            val track = AudioTrack.Builder()
                .setAudioAttributes(
                    AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                        .build()
                )
                .setAudioFormat(
                    AudioFormat.AudioFormatBuilder()
                        .setSampleRate(sampleRate)
                        .setChannelMask(AudioFormat.CHANNEL_OUT_STEREO)
                        .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                        .build()
                )
                .setBufferSizeInBytes(minBufBytes)
                .setTransferMode(AudioTrack.MODE_STREAM)
                .build()

            val framesPerChunk = 1024
            val pcm = ShortArray(framesPerChunk * 2)

            var currentMaster = 0f
            var currentBreath = targetBreathGain
            var brownL = 0f
            var brownR = 0f
            var lpL = 0f
            var lpR = 0f
            var lfoPhase = 0.0
            var phaseL = 0.0
            var phaseR = 0.0
            val rng = Random(System.currentTimeMillis())

            try {
                track.play()
                while (isActive) {
                    if (targetMasterGain <= 0.001f && currentMaster <= 0.002f) {
                        break
                    }
                    val lfoStep = if (holdDampen) 0.00001 else 0.00013

                    for (i in 0 until framesPerChunk) {
                        currentMaster += (targetMasterGain - currentMaster) * 0.0005f
                        currentBreath += (targetBreathGain - currentBreath) * 0.0012f
                        val gain = currentMaster * currentBreath

                        val whiteL = rng.nextFloat() * 2f - 1f
                        val whiteR = rng.nextFloat() * 2f - 1f

                        val outL: Float
                        val outR: Float

                        when (sound) {
                            AmbientSound.RAIN -> {
                                brownL = (brownL + 0.035f * whiteL) * 0.965f
                                brownR = (brownR + 0.035f * whiteR) * 0.965f
                                lpL += 0.16f * (whiteL * 0.28f - lpL)
                                lpR += 0.16f * (whiteR * 0.28f - lpR)
                                outL = (brownL * 0.45f + lpL * 0.55f) * 0.36f * gain
                                outR = (brownR * 0.45f + lpR * 0.55f) * 0.36f * gain
                            }
                            AmbientSound.FOREST -> {
                                lfoPhase += lfoStep
                                val sweep = (0.55 + 0.45 * sin(2.0 * PI * lfoPhase)).toFloat()
                                val alpha = 0.025f + sweep * 0.055f
                                lpL += alpha * (whiteL - lpL)
                                lpR += alpha * (whiteR - lpR)
                                outL = lpL * (0.24f + 0.14f * sweep) * gain
                                outR = lpR * (0.24f + 0.14f * sweep) * gain
                            }
                            AmbientSound.DELTA -> {
                                // Stereo 2.5 Hz binaural beat (180 Hz L / 182.5 Hz R) + warm air bed
                                phaseL += 180.0 / sampleRate
                                phaseR += 182.5 / sampleRate
                                if (phaseL >= 1.0) phaseL -= 1.0
                                if (phaseR >= 1.0) phaseR -= 1.0
                                brownL = (brownL + 0.02f * whiteL) * 0.98f
                                brownR = (brownR + 0.02f * whiteR) * 0.98f
                                val toneL = sin(2.0 * PI * phaseL).toFloat() * 0.10f
                                val toneR = sin(2.0 * PI * phaseR).toFloat() * 0.10f
                                outL = (toneL + brownL * 0.18f) * gain
                                outR = (toneR + brownR * 0.18f) * gain
                            }
                            AmbientSound.SILENCE -> {
                                outL = 0f
                                outR = 0f
                            }
                        }

                        val sL = (outL.coerceIn(-0.95f, 0.95f) * Short.MAX_VALUE).toInt().toShort()
                        val sR = (outR.coerceIn(-0.95f, 0.95f) * Short.MAX_VALUE).toInt().toShort()
                        pcm[i * 2] = sL
                        pcm[i * 2 + 1] = sR
                    }
                    track.write(pcm, 0, pcm.size)
                }
            } finally {
                runCatching {
                    track.pause()
                    track.flush()
                    track.stop()
                    track.release()
                }
            }
        }
    }

    fun setBreathSync(synced: Boolean, phase: BreathPhase, breathFill: Float) {
        if (!synced) {
            targetBreathGain = 1f
            holdDampen = false
            return
        }
        val smooth = (0.5 - 0.5 * cos(PI * breathFill.coerceIn(0f, 1f))).toFloat()
        when (phase) {
            BreathPhase.INHALE -> {
                targetBreathGain = 0.40f + 0.60f * smooth
                holdDampen = false
            }
            BreathPhase.HOLD -> {
                targetBreathGain = 1.0f
                holdDampen = true
            }
            BreathPhase.EXHALE -> {
                targetBreathGain = 0.36f + 0.64f * smooth
                holdDampen = false
            }
            BreathPhase.PREPARE -> {
                targetBreathGain = 0.45f
                holdDampen = false
            }
            else -> {
                targetBreathGain = 0.55f
                holdDampen = false
            }
        }
    }

    fun stop(fadeOut: Boolean = true) {
        targetMasterGain = 0f
        activeSound = AmbientSound.SILENCE
        val oldJob = playJob
        playJob = null
        if (oldJob != null) {
            if (fadeOut) {
                scope.launch {
                    delay(420)
                    oldJob.cancel()
                }
            } else {
                oldJob.cancel()
            }
        }
    }
}
