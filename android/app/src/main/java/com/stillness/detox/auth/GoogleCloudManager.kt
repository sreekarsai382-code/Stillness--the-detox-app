package com.stillness.detox.auth

import android.content.Context
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialException
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseOptions
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.stillness.detox.model.AmbientSound
import com.stillness.detox.model.BedtimeConfig
import com.stillness.detox.model.BlockedDomain
import com.stillness.detox.model.DetoxUiState
import com.stillness.detox.model.FocusSessionLog
import com.stillness.detox.model.FrictionConfig
import com.stillness.detox.model.FrictionMode
import com.stillness.detox.model.InterceptLog
import com.stillness.detox.model.ManagedApp
import com.stillness.detox.model.ScheduleRule
import com.stillness.detox.model.SignedInAccount
import kotlinx.coroutines.tasks.await

object GoogleCloudManager {

    private const val PROJECT_ID = "ecstatic-abbey-l3x0l"
    private const val APPLICATION_ID = "1:981717007377:web:cc8b9d62c8c270100e45b0"
    private const val API_KEY = "AIzaSyAety_341o6TY7jaCCh_HrKOjUClOCiA-U"
    private const val STORAGE_BUCKET = "ecstatic-abbey-l3x0l.firebasestorage.app"
    private const val SENDER_ID = "981717007377"
    private const val FIRESTORE_DATABASE_ID = "ai-studio-stillness50digit-99777f82-8d3f-4937-a728-6c96ae1389c7"
    private const val WEB_OAUTH_CLIENT_ID = "981717007377-ovn64dh9ueef96b2a74aedpqa5qqcn2f.apps.googleusercontent.com"

    @Volatile
    private var initialized = false

    private fun ensureInitialized(context: Context): FirebaseApp {
        val existing = FirebaseApp.getApps(context.applicationContext).firstOrNull()
        if (existing != null) {
            initialized = true
            return existing
        }
        val options = FirebaseOptions.Builder()
            .setProjectId(PROJECT_ID)
            .setApplicationId(APPLICATION_ID)
            .setApiKey(API_KEY)
            .setStorageBucket(STORAGE_BUCKET)
            .setGcmSenderId(SENDER_ID)
            .build()
        val app = FirebaseApp.initializeApp(context.applicationContext, options)
        initialized = true
        return app
    }

    private fun auth(context: Context): FirebaseAuth {
        return FirebaseAuth.getInstance(ensureInitialized(context))
    }

    private fun firestore(context: Context): FirebaseFirestore {
        return FirebaseFirestore.getInstance(ensureInitialized(context), FIRESTORE_DATABASE_ID)
    }

    fun currentAccount(context: Context): SignedInAccount? {
        val user = runCatching { auth(context).currentUser }.getOrNull() ?: return null
        return user.toSignedInAccount()
    }

    suspend fun signInWithGoogle(activityContext: Context): Result<SignedInAccount> {
        return try {
            ensureInitialized(activityContext)
            val credentialManager = CredentialManager.create(activityContext)
            val googleIdOption = GetGoogleIdOption.Builder()
                .setFilterByAuthorizedAccounts(false)
                .setServerClientId(WEB_OAUTH_CLIENT_ID)
                .setAutoSelectEnabled(false)
                .build()

            val request = GetCredentialRequest.Builder()
                .addCredentialOption(googleIdOption)
                .build()

            val result = credentialManager.getCredential(
                request = request,
                context = activityContext
            )

            val credential = result.credential
            if (credential !is CustomCredential ||
                credential.type != GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
            ) {
                return Result.failure(IllegalStateException("Unexpected credential type returned."))
            }

            val googleIdCredential = GoogleIdTokenCredential.createFrom(credential.data)
            val firebaseCredential = GoogleAuthProvider.getCredential(googleIdCredential.idToken, null)
            val authResult = auth(activityContext).signInWithCredential(firebaseCredential).await()
            val user = authResult.user
                ?: return Result.failure(IllegalStateException("Google authentication succeeded without user profile."))

            ensureUserAccountDoc(activityContext, user)
            Result.success(user.toSignedInAccount())
        } catch (ex: GetCredentialException) {
            Result.failure(
                IllegalStateException(
                    "Google Sign-In needs your debug SHA-1 registered in Firebase Console ($PROJECT_ID) or was cancelled."
                )
            )
        } catch (ex: Exception) {
            Result.failure(ex)
        }
    }

    suspend fun signOut(context: Context) {
        runCatching { auth(context).signOut() }
        runCatching {
            CredentialManager.create(context).clearCredentialState(ClearCredentialStateRequest())
        }
    }

    suspend fun ensureUserAccountDoc(context: Context, user: FirebaseUser) {
        val db = firestore(context)
        val ref = db.collection("users").document(user.uid)
        val snap = ref.get().await()
        val displayName = (user.displayName ?: "Stillness Member").take(120)
        val email = (user.email ?: "").take(200)
        val photoUrl = (user.photoUrl?.toString() ?: "").take(500)

        if (!snap.exists()) {
            ref.set(
                mapOf(
                    "uid" to user.uid,
                    "displayName" to displayName,
                    "email" to email,
                    "photoUrl" to photoUrl,
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
        } else {
            ref.update(
                mapOf(
                    "displayName" to displayName,
                    "email" to email,
                    "photoUrl" to photoUrl,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
        }
    }

    suspend fun saveWorkspace(context: Context, uid: String, state: DetoxUiState) {
        val user = auth(context).currentUser ?: return
        ensureUserAccountDoc(context, user)
        val db = firestore(context)
        val ref = db.collection("users").document(uid).collection("workspace").document("primary")

        val mutableFields = hashMapOf<String, Any>(
            "dailyGoalMinutes" to state.dailyGoalMinutes.coerceIn(15, 720),
            "streakDays" to state.streakDays.coerceIn(0, 36500),
            "graceDaysRemaining" to state.graceDaysRemaining.coerceIn(0, 30),
            "theme" to if (state.darkTheme) "dark" else "light",
            "apps" to state.apps.take(50).map { a ->
                mapOf(
                    "id" to a.id,
                    "name" to a.name,
                    "category" to a.category,
                    "packageName" to a.packageName,
                    "dailyCapMinutes" to a.dailyCapMinutes,
                    "openCap" to a.openCap,
                    "opensToday" to a.opensToday,
                    "usedTodayMinutes" to a.usedTodayMinutes,
                    "shielded" to a.shielded,
                    "mode" to a.mode.name.lowercase()
                )
            },
            "domains" to state.domains.take(50).map { d ->
                mapOf("id" to d.id, "host" to d.host, "note" to d.note, "active" to d.active)
            },
            "schedules" to state.schedules.take(25).map { s ->
                mapOf(
                    "id" to s.id,
                    "name" to s.name,
                    "startTime" to s.startTime,
                    "endTime" to s.endTime,
                    "days" to s.days,
                    "mode" to s.mode.name.lowercase(),
                    "active" to s.active,
                    "description" to s.description
                )
            },
            "friction" to mapOf(
                "baseWaitSeconds" to state.friction.baseWaitSeconds,
                "incrementPerOpenSeconds" to state.friction.incrementPerOpenSeconds,
                "cooldownMinutes" to state.friction.cooldownMinutes,
                "maxMinutesPerOpen" to state.friction.maxMinutesPerOpen,
                "customPromptMessage" to state.friction.customPromptMessage,
                "activePresetName" to state.friction.activePresetName
            ),
            "bedtime" to mapOf(
                "enabled" to state.bedtime.enabled,
                "sunsetStart" to state.bedtime.sunsetStart,
                "morningRelease" to state.bedtime.morningRelease,
                "sunsetDimming" to state.bedtime.sunsetDimming,
                "sunsetMonochrome" to state.bedtime.sunsetMonochrome,
                "previewSunsetNow" to state.bedtime.previewSunsetNow
            ),
            "sessions" to state.sessions.take(50).map { ses ->
                mapOf(
                    "id" to ses.id,
                    "label" to ses.label,
                    "durationMinutes" to ses.durationMinutes,
                    "completedAt" to ses.completedAtMillis,
                    "blocksDeflected" to ses.blocksDeflected,
                    "ambient" to ses.ambient.name.lowercase()
                )
            },
            "intercepts" to state.intercepts.take(60).map { ev ->
                buildMap<String, Any> {
                    put("id", ev.id)
                    put("appName", ev.appName)
                    put("technique", ev.technique)
                    put("outcome", ev.outcome)
                    put("waitSeconds", ev.waitSeconds)
                    put("timestamp", ev.timestampMillis)
                    if (!ev.trigger.isNullOrBlank()) put("trigger", ev.trigger)
                    if (!ev.note.isNullOrBlank()) put("note", ev.note)
                    if (!ev.offlineSwap.isNullOrBlank()) put("offlineSwap", ev.offlineSwap)
                }
            },
            "updatedAt" to FieldValue.serverTimestamp()
        )

        val snap = ref.get().await()
        if (!snap.exists()) {
            mutableFields["ownerId"] = uid
            ref.set(mutableFields).await()
        } else {
            ref.update(mutableFields).await()
        }
    }

    @Suppress("UNCHECKED_CAST")
    suspend fun loadWorkspace(context: Context, uid: String, fallback: DetoxUiState): DetoxUiState? {
        val db = firestore(context)
        val snap = db.collection("users").document(uid).collection("workspace").document("primary").get().await()
        if (!snap.exists()) return null

        val goal = (snap.getLong("dailyGoalMinutes") ?: fallback.dailyGoalMinutes.toLong()).toInt()
        val streak = (snap.getLong("streakDays") ?: fallback.streakDays.toLong()).toInt()
        val grace = (snap.getLong("graceDaysRemaining") ?: fallback.graceDaysRemaining.toLong()).toInt()
        val themeStr = snap.getString("theme")
        val darkTheme = if (themeStr != null) themeStr == "dark" else fallback.darkTheme

        val rawApps = snap.get("apps") as? List<Map<String, Any?>>
        val apps = rawApps?.mapIndexed { idx, m ->
            ManagedApp(
                id = m["id"] as? String ?: "app-$idx",
                name = m["name"] as? String ?: "App",
                category = m["category"] as? String ?: "Social",
                packageName = m["packageName"] as? String ?: "",
                dailyCapMinutes = (m["dailyCapMinutes"] as? Number)?.toInt() ?: 20,
                openCap = (m["openCap"] as? Number)?.toInt() ?: 4,
                opensToday = (m["opensToday"] as? Number)?.toInt() ?: 0,
                usedTodayMinutes = (m["usedTodayMinutes"] as? Number)?.toInt() ?: 0,
                shielded = m["shielded"] as? Boolean ?: true,
                mode = parseMode(m["mode"] as? String)
            )
        } ?: fallback.apps

        val rawDomains = snap.get("domains") as? List<Map<String, Any?>>
        val domains = rawDomains?.mapIndexed { idx, m ->
            BlockedDomain(
                id = m["id"] as? String ?: "dom-$idx",
                host = m["host"] as? String ?: "",
                note = m["note"] as? String ?: "Custom rule",
                active = m["active"] as? Boolean ?: true
            )
        } ?: fallback.domains

        val rawSchedules = snap.get("schedules") as? List<Map<String, Any?>>
        val schedules = rawSchedules?.mapIndexed { idx, m ->
            ScheduleRule(
                id = m["id"] as? String ?: "sch-$idx",
                name = m["name"] as? String ?: "Schedule",
                startTime = m["startTime"] as? String ?: "09:00",
                endTime = m["endTime"] as? String ?: "12:00",
                days = (m["days"] as? List<Number>)?.map { it.toInt() } ?: listOf(0, 1, 2, 3, 4),
                mode = parseMode(m["mode"] as? String),
                active = m["active"] as? Boolean ?: true,
                description = m["description"] as? String ?: ""
            )
        } ?: fallback.schedules

        val fricMap = snap.get("friction") as? Map<String, Any?>
        val friction = if (fricMap != null) {
            FrictionConfig(
                baseWaitSeconds = (fricMap["baseWaitSeconds"] as? Number)?.toInt() ?: fallback.friction.baseWaitSeconds,
                incrementPerOpenSeconds = (fricMap["incrementPerOpenSeconds"] as? Number)?.toInt() ?: fallback.friction.incrementPerOpenSeconds,
                cooldownMinutes = (fricMap["cooldownMinutes"] as? Number)?.toInt() ?: fallback.friction.cooldownMinutes,
                maxMinutesPerOpen = (fricMap["maxMinutesPerOpen"] as? Number)?.toInt() ?: fallback.friction.maxMinutesPerOpen,
                customPromptMessage = fricMap["customPromptMessage"] as? String ?: fallback.friction.customPromptMessage,
                activePresetName = fricMap["activePresetName"] as? String ?: fallback.friction.activePresetName
            )
        } else fallback.friction

        val bedMap = snap.get("bedtime") as? Map<String, Any?>
        val bedtime = if (bedMap != null) {
            BedtimeConfig(
                enabled = bedMap["enabled"] as? Boolean ?: fallback.bedtime.enabled,
                sunsetStart = bedMap["sunsetStart"] as? String ?: fallback.bedtime.sunsetStart,
                morningRelease = bedMap["morningRelease"] as? String ?: fallback.bedtime.morningRelease,
                sunsetDimming = bedMap["sunsetDimming"] as? Boolean ?: fallback.bedtime.sunsetDimming,
                sunsetMonochrome = bedMap["sunsetMonochrome"] as? Boolean ?: fallback.bedtime.sunsetMonochrome,
                previewSunsetNow = bedMap["previewSunsetNow"] as? Boolean ?: fallback.bedtime.previewSunsetNow,
                eveningSound = fallback.bedtime.eveningSound
            )
        } else fallback.bedtime

        val rawSessions = snap.get("sessions") as? List<Map<String, Any?>>
        val sessions = rawSessions?.mapIndexed { idx, m ->
            FocusSessionLog(
                id = m["id"] as? String ?: "ses-$idx",
                label = m["label"] as? String ?: "Focus block",
                durationMinutes = (m["durationMinutes"] as? Number)?.toInt() ?: 25,
                completedAtMillis = (m["completedAt"] as? Number)?.toLong() ?: System.currentTimeMillis(),
                blocksDeflected = (m["blocksDeflected"] as? Number)?.toInt() ?: 0,
                ambient = parseAmbient(m["ambient"] as? String)
            )
        } ?: fallback.sessions

        val rawIntercepts = snap.get("intercepts") as? List<Map<String, Any?>>
        val intercepts = rawIntercepts?.mapIndexed { idx, m ->
            InterceptLog(
                id = m["id"] as? String ?: "int-$idx",
                appName = m["appName"] as? String ?: "App",
                technique = m["technique"] as? String ?: "Pause",
                outcome = m["outcome"] as? String ?: "dismissed",
                waitSeconds = (m["waitSeconds"] as? Number)?.toInt() ?: 6,
                timestampMillis = (m["timestamp"] as? Number)?.toLong() ?: System.currentTimeMillis(),
                trigger = m["trigger"] as? String,
                note = m["note"] as? String,
                offlineSwap = m["offlineSwap"] as? String
            )
        } ?: fallback.intercepts

        return fallback.copy(
            darkTheme = darkTheme,
            dailyGoalMinutes = goal,
            streakDays = streak,
            graceDaysRemaining = grace,
            apps = apps,
            domains = domains,
            schedules = schedules,
            friction = friction,
            bedtime = bedtime,
            sessions = sessions,
            intercepts = intercepts
        )
    }

    private fun parseMode(raw: String?): FrictionMode = when (raw?.lowercase()) {
        "gentle" -> FrictionMode.GENTLE
        "hard" -> FrictionMode.HARD
        else -> FrictionMode.TIMED
    }

    private fun parseAmbient(raw: String?): AmbientSound = when (raw?.lowercase()) {
        "rain" -> AmbientSound.RAIN
        "forest" -> AmbientSound.FOREST
        "delta" -> AmbientSound.DELTA
        else -> AmbientSound.SILENCE
    }

    private fun FirebaseUser.toSignedInAccount(): SignedInAccount {
        return SignedInAccount(
            uid = uid,
            displayName = displayName ?: "Stillness Member",
            email = email ?: "",
            photoUrl = photoUrl?.toString()
        )
    }
}
