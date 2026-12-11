import { Config } from '@remotion/cli/config';
// Lokal mit Grafikkarte: 'angle' (Windows/macOS) bzw. 'angle-egl' / 'vulkan' (Linux + NVIDIA).
// Ohne GPU (Cloud-Container): per CLI --gl=swangle überschreiben.
Config.setChromiumOpenGlRenderer('angle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setConcurrency(4);
