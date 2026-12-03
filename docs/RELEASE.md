# Cents 发布配置

## 应用身份

- 产品名称：`Cents`
- npm 包名：`cents`
- Android applicationId：`com.textline.cents`
- GitHub 仓库：`TextlineX/Cents`

## GitHub Actions Secrets

在 GitHub 仓库的 Settings → Secrets and variables → Actions 中添加：

- `ANDROID_KEYSTORE_BASE64`：Release keystore 的 Base64 内容
- `ANDROID_KEYSTORE_PASSWORD`：keystore 密码
- `ANDROID_KEY_ALIAS`：签名 alias
- `ANDROID_KEY_PASSWORD`：alias 密码

不要把 `.jks`、`.keystore`、密码或 Base64 内容提交到 Git。

## 生成签名文件

在安全的本机目录执行：

```bash
keytool -genkeypair \
  -v \
  -keystore cents-release.jks \
  -alias cents \
  -keyalg RSA \
  -keysize 4096 \
  -validity 10000
```

转换为 GitHub Secret 所需的 Base64：

```bash
base64 -w0 cents-release.jks
```

Actions 会在推送匹配 `v*.*.*` 的版本 Tag 或手动触发时运行测试、构建并签名多个架构 APK。
Tag 构建完成后会自动创建 GitHub Release，并将 APK 作为 Release assets 发布；同时保存在
workflow artifact `cents-android-release` 中。当前输出架构为：

- `arm64-v8a`
- `armeabi-v7a`
- `x86_64`
- `x86`

项目不会构建 AAB。

## 发布命令

```bash
git tag v1.0.1
git push origin v1.0.1
```

版本号应遵循 `vMAJOR.MINOR.PATCH` 格式。Release notes 由 GitHub Actions 自动生成。
