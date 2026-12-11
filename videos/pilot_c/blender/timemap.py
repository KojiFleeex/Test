"""v2 retime: shots were designed against the old 38.5 s Kokoro voice (24 fps, frames 0-923).
The new voice (Adam, voice2/voice.wav) is ~32.6 s. Piecewise-linear map old seconds -> new seconds,
anchored on the same words (old times from voice/words.json, new from voice2/words.json)."""
FPS = 24
A = [  # (old s, new s)
    (0.0, 0.0), (4.54, 3.55), (7.28, 6.25), (8.2, 6.96), (9.12, 7.82), (11.46, 9.70), (12.74, 10.75),
    (14.72, 12.40), (16.2, 13.82), (17.82, 15.30), (18.34, 15.70), (19.24, 16.30), (19.7, 16.80),
    (20.78, 18.12), (21.82, 19.04), (24.02, 21.66), (25.44, 22.60), (28.26, 24.94), (29.58, 25.94),
    (31.14, 27.22), (32.6, 28.05), (33.32, 28.80), (33.96, 29.30), (35.46, 30.24), (36.58, 31.26),
    (38.5, 32.60),
]
NEW_FRAMES = int(round(A[-1][1] * FPS))  # 782


def sec(old_frame):
    t = old_frame / FPS
    for (a0, b0), (a1, b1) in zip(A, A[1:]):
        if t <= a1 or (a1, b1) == A[-1]:
            return b0 + (t - a0) * (b1 - b0) / (a1 - a0)


def frame(old_frame):
    """new frame (float) for an old frame number"""
    return sec(old_frame) * FPS
