package org.deadcow.deadcord

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import androidx.exifinterface.media.ExifInterface
import java.io.File
import java.io.FileOutputStream
import java.io.InputStream

object ExifStripper {

    fun cleanImageUri(context: Context, sourceUri: Uri): Uri {
        return try {
            val contentResolver = context.contentResolver
            val mimeType = contentResolver.getType(sourceUri) ?: "image/jpeg"

            val outDir = File(context.cacheDir, "clean_uploads")
            if (!outDir.exists()) outDir.mkdirs()

            val ext = when {
                mimeType.contains("png") -> ".png"
                mimeType.contains("webp") -> ".webp"
                else -> ".jpg"
            }

            val outFile = File(outDir, "upload_${System.currentTimeMillis()}$ext")

            val inputStream: InputStream? = contentResolver.openInputStream(sourceUri)
            if (inputStream != null) {
                if (ext == ".png") {
                    // Pour PNG, décoder et ré-enregistrer retire les métadonnées textuelles
                    val bitmap = BitmapFactory.decodeStream(inputStream)
                    inputStream.close()
                    if (bitmap != null) {
                        FileOutputStream(outFile).use { fos ->
                            bitmap.compress(Bitmap.CompressFormat.PNG, 100, fos)
                        }
                        bitmap.recycle()
                        return Uri.fromFile(outFile)
                    }
                } else {
                    // Pour JPEG / WebP, copier puis purger avec ExifInterface
                    FileOutputStream(outFile).use { fos ->
                        inputStream.copyTo(fos)
                    }
                    inputStream.close()

                    try {
                        val exif = ExifInterface(outFile.absolutePath)
                        val tagsToRemove = arrayOf(
                            ExifInterface.TAG_GPS_LATITUDE,
                            ExifInterface.TAG_GPS_LONGITUDE,
                            ExifInterface.TAG_GPS_ALTITUDE,
                            ExifInterface.TAG_GPS_LATITUDE_REF,
                            ExifInterface.TAG_GPS_LONGITUDE_REF,
                            ExifInterface.TAG_GPS_ALTITUDE_REF,
                            ExifInterface.TAG_GPS_TIMESTAMP,
                            ExifInterface.TAG_GPS_DATESTAMP,
                            ExifInterface.TAG_MAKE,
                            ExifInterface.TAG_MODEL,
                            ExifInterface.TAG_DATETIME,
                            ExifInterface.TAG_DATETIME_ORIGINAL,
                            ExifInterface.TAG_DATETIME_DIGITIZED,
                            ExifInterface.TAG_USER_COMMENT,
                            ExifInterface.TAG_SOFTWARE,
                            ExifInterface.TAG_ARTIST,
                            ExifInterface.TAG_COPYRIGHT,
                            ExifInterface.TAG_DEVICE_SETTING_DESCRIPTION
                        )
                        for (tag in tagsToRemove) {
                            exif.setAttribute(tag, null)
                        }
                        exif.saveAttributes()
                    } catch (_: Exception) {}

                    return Uri.fromFile(outFile)
                }
            }
            sourceUri
        } catch (_: Exception) {
            sourceUri
        }
    }
}
