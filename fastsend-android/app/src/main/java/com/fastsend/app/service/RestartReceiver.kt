package com.fastsend.app.service

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/**
 * Restarts FastSendService after task swipe or OEM background kill
 * without triggering BackgroundServiceStartNotAllowedException.
 */
class RestartReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val prefs = context.getSharedPreferences("fastsend_prefs", Context.MODE_PRIVATE)
        if (prefs.getBoolean("service_enabled", true) && !FastSendService.isRunning) {
            try {
                FastSendService.start(context.applicationContext)
            } catch (_: Exception) {
            }
        }
    }
}
