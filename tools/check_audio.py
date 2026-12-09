"""Compare a render's audio with the master narration: offset, gain, duplicate-track check.

Usage:  python tools/check_audio.py out/<n>/<render>.mp4 inputs/<n>/<master>.mp3
Decodes both to 16 kHz mono with ffmpeg, cross-correlates (offset), compares loudness and
checks the residual after aligning: a duplicated/echoed narration shows up as a second
correlation peak and a large residual.
"""
import subprocess
import sys

import numpy as np


def load(path: str) -> np.ndarray:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768


def main() -> None:
    a, b = load(sys.argv[1]), load(sys.argv[2])  # a = render, b = master
    n = min(len(a), len(b))
    L = 1 << int(np.ceil(np.log2(2 * n)))
    c = np.fft.irfft(np.fft.rfft(a[:n], L) * np.conj(np.fft.rfft(b[:n], L)), L)
    c = np.concatenate([c[-n + 1:], c[:n]])
    lags = np.arange(-n + 1, n)
    k = int(np.argmax(c))
    lag = lags[k]
    c_norm = c / c[k]
    mask = np.abs(lags - lag) > 1600  # ignore ±100 ms around the main peak
    second = float(c_norm[mask].max())
    aa = a[max(lag, 0):][: n - abs(lag)]
    bb = b[max(-lag, 0):][: n - abs(lag)]
    g = float(np.dot(aa, bb) / np.dot(bb, bb))
    resid = aa - g * bb
    rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    print(f"durations: render {len(a) / 16000:.3f}s, master {len(b) / 16000:.3f}s")
    print(f"offset: {lag / 16:.2f} ms ({'render later' if lag > 0 else 'render earlier' if lag < 0 else 'none'})")
    print(f"gain render/master: {20 * np.log10(abs(g)):+.2f} dB (loudness normalisation)")
    print(f"correlation: {np.corrcoef(aa, bb)[0, 1]:.4f}; residual {rms(resid) - rms(aa):+.1f} dB below render "
          f"(SFX + processing); strongest echo peak {second:.2f} of main (duplicate track would be ~0.5–1.0)")


if __name__ == "__main__":
    main()
