use sha2::{Digest, Sha256};
use tauri::{command, Manager};
use uuid::Uuid;

const APP_KEY: &str = "78ab6bc4c8f5e1a5";
const APP_SECRET: &str = "jYOJPLr0Mu9rCp77YAMWGYX1GirBe92w";
const API_URL: &str = "https://openapi.youdao.com/api";

/// 截断逻辑：q长度≤20直接返回；>20则取前10字符+长度+后10字符
fn truncate(q: &str) -> String {
    let len = q.chars().count();
    if len <= 20 {
        q.to_string()
    } else {
        let chars: Vec<char> = q.chars().collect();
        format!(
            "{}{}{}",
            chars[..10].iter().collect::<String>(),
            len,
            chars[len - 10..].iter().collect::<String>()
        )
    }
}

#[command]
async fn translate(q: String) -> Result<String, String> {
    let salt = Uuid::new_v4().to_string();
    let curtime = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_secs()
        .to_string();

    let input = truncate(&q);
    let sign_str = format!("{}{}{}{}{}", APP_KEY, input, salt, curtime, APP_SECRET);
    let sign = format!("{:x}", Sha256::digest(sign_str.as_bytes()));

    let client = reqwest::Client::new();
    let params = [
        ("q", q.as_str()),
        ("from", "zh-CHS"),
        ("to", "en"),
        ("appKey", APP_KEY),
        ("salt", &salt),
        ("sign", &sign),
        ("signType", "v3"),
        ("curtime", &curtime),
    ];

    let resp = client
        .post(API_URL)
        .form(&params)
        .send()
        .await
        .map_err(|e| format!("网络请求失败: {}", e))?;

    let body: serde_json::Value = resp
        .json()
        .await
        .map_err(|e| format!("解析响应失败: {}", e))?;

    let error_code = body["errorCode"].as_str().unwrap_or("unknown");

    if error_code != "0" {
        return Err(format!("翻译失败 (错误码: {})", error_code));
    }

    let translation = body["translation"]
        .as_array()
        .and_then(|arr| arr.first())
        .and_then(|v| v.as_str())
        .unwrap_or("(无翻译结果)")
        .to_string();

    Ok(translation)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![translate])
        .setup(|app| {
            if let Some(window) = app.get_webview_window("main") {
                if let Ok(Some(monitor)) = window.primary_monitor() {
                    let size = monitor.size();
                    let scale = monitor.scale_factor();
                    let w = size.width as f64 / scale / 2.0;
                    let h = size.height as f64 / scale / 2.0;
                    let _ = window.set_size(tauri::Size::Logical((w, h).into()));
                }
            }
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
