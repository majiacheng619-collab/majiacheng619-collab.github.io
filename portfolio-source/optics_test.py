"""Keep the 3D shot, its 2D delivery and its number of frames in agreement."""
import hashlib
import math
from pathlib import Path
import struct
import unittest

from optics.generate_field import FRAMES, FRAME_SIDE, COLS, ROWS, sample, path


def dimensions(data):
    if data[:4] != b'RIFF' or data[8:12] != b'WEBP':
        raise ValueError('Expected a WebP image')
    if data[12:16] == b'VP8X':
        return tuple(1+int.from_bytes(data[i:i+3], 'little') for i in (24, 27))
    if data[12:16] == b'VP8 ' and data[23:26] == b'\x9d\x01\x2a':
        return tuple(n & 0x3fff for n in struct.unpack('<HH', data[26:30]))
    raise ValueError('Unrecognized WebP layout')


class ShotTests(unittest.TestCase):
    def test_camera_and_object_order(self):
        poses = path()
        self.assertEqual(len(poses), FRAMES)
        self.assertAlmostEqual(poses[0].width, 4.72)
        self.assertAlmostEqual(poses[-1].width, 7.69)
        self.assertEqual(poses[0][-3:], (0, 0, 0))
        self.assertEqual(poses[-1][-3:], (1, 1, 1))
        for pose in poses:
            self.assertGreaterEqual(pose.lift, pose.detach)
            self.assertGreaterEqual(pose.detach, pose.pop)
            self.assertTrue(all(map(math.isfinite, pose.position + pose.target)))

    def test_backward_travel_and_bounds(self):
        poses = path()
        self.assertEqual([sample(i/(FRAMES-1)) for i in reversed(range(FRAMES))], poses[::-1])
        for value in (-.01, 1.01, math.nan):
            with self.assertRaises(ValueError):
                sample(value)

    def test_compact_artwork(self):
        folder = Path(__file__).parent / 'assets-overrides'
        sheets = sorted(folder.glob('story-lesson-*.webp'))
        seen = set()
        self.assertEqual(len(sheets)*COLS*ROWS, FRAMES)
        for i, file in enumerate(sheets):
            self.assertEqual(file.name, f'story-lesson-{i}.webp')
            data = file.read_bytes()
            self.assertEqual(dimensions(data), (COLS*FRAME_SIDE, ROWS*FRAME_SIDE))
            seen.add(hashlib.sha256(data).digest())
        self.assertEqual(len(seen),len(sheets))
        w,h = dimensions((folder/'story-lesson.webp').read_bytes())
        self.assertEqual(w,h)
        self.assertGreaterEqual(w, FRAME_SIDE)
