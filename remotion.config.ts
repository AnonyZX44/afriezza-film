import {Config} from "@remotion/cli/config";

const isAndroid = process.platform === "android";

Config.setConcurrency(isAndroid ? 1 : 4);

if (isAndroid) {
  Config.setBrowserExecutable("/data/data/com.termux/files/usr/bin/chromium-browser");
  Config.setChromiumOpenGlRenderer("swangle");
  Config.setChromiumDisableWebSecurity(true);
}

Config.setVideoImageFormat("jpeg");
Config.setCodec("h264");
Config.setCrf(28);
Config.setPixelFormat("yuv420p");
Config.setOverwriteOutput(true);
