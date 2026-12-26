package com.fastsend.app.protocol

import android.net.Uri
import org.json.JSONObject

data class DeviceInfo(
    val alias: String,
    val version: String = "2.1",
    val deviceModel: String,
    val deviceType: String = "mobile",
    val fingerprint: String,
    val port: Int = 53317,
    val protocol: String = "http",
    val download: Boolean = false,
    val announce: Boolean = false
) {
    fun toJson(announceFlag: Boolean = announce): JSONObject = JSONObject().apply {
        put("alias", alias)
        put("version", version)
        put("deviceModel", deviceModel)
        put("deviceType", deviceType)
        put("fingerprint", fingerprint)
        put("port", port)
        put("protocol", protocol)
        put("download", download)
        put("announce", announceFlag)
    }

    companion object {
        fun fromJson(obj: JSONObject): DeviceInfo = DeviceInfo(
            alias = obj.optString("alias", "Perangkat"),
            version = obj.optString("version", "2.1"),
            deviceModel = obj.optString("deviceModel", "Device"),
            deviceType = obj.optString("deviceType", "desktop"),
            fingerprint = obj.optString("fingerprint", ""),
            port = obj.optInt("port", 53317),
            protocol = obj.optString("protocol", "http"),
            download = obj.optBoolean("download", false),
            announce = obj.optBoolean("announce", false)
        )
    }
}

data class PeerDevice(
    val info: DeviceInfo,
    val ip: String,
    val lastSeenMs: Long = System.currentTimeMillis()
)

data class IncomingFileMeta(
    val id: String,
    val fileName: String,
    val size: Long,
    val fileType: String
)

data class IncomingTransferRequest(
    val requestId: String,
    val sender: DeviceInfo,
    val files: List<IncomingFileMeta>,
    val totalBytes: Long
)

data class SavedFileRecord(
    val fileName: String,
    val size: Long,
    val senderAlias: String,
    val uri: Uri?,
    val timestampMs: Long = System.currentTimeMillis()
)

fun formatByteSize(bytes: Long): String {
    if (bytes <= 0L) return "0 B"
    val units = arrayOf("B", "KB", "MB", "GB")
    var value = bytes.toDouble()
    var idx = 0
    while (value >= 1024.0 && idx < units.lastIndex) {
        value /= 1024.0
        idx++
    }
    return if (value >= 10 || idx == 0) {
        String.format("%.0f %s", value, units[idx])
    } else {
        String.format("%.1f %s", value, units[idx])
    }
}
