"""Camera path and orthographic field width for the course illustration.

The site consumes only the compressed renders. The Blender scene and the
lightweight preflight use this same deterministic camera model.
"""
import argparse
import json
import math
from typing import NamedTuple

FRAMES = 72
FRAME_SIDE = 640
COLS, ROWS = 4, 3


class Camera(NamedTuple):
    position: tuple[float, float, float]
    target: tuple[float, float, float]
    width: float
    lift: float
    detach: float
    pop: float


def smooth(value):
    t = max(0, min(value, 1))
    return t*t*(3 - 2*t)


def sample(t: float) -> Camera:
    if not 0 <= t <= 1:
        raise ValueError('Progress must be within the shot')
    lift = smooth((t - .06) / .65)
    detach = smooth((t - .26) / .74)
    pop = smooth((t - .57) / .43)
    heading = math.radians(-17 + 34*t)
    theta = math.radians(24 + 22*t)
    return Camera(
        (math.sin(heading)*11*math.cos(theta),
         -math.cos(heading)*11*math.cos(theta),
         11*math.sin(theta) + .62),
        (0., 0., .62 + lift*.39 - pop*.12),
        4.72 + .89*smooth(t*1.85) + 2.08*detach,
        lift, detach, pop,
    )


def path():
    return [sample(i/(FRAMES-1)) for i in range(FRAMES)]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Check the shot without Blender')
    poses = path()
    if parser.parse_args().check:
        if FRAMES % (ROWS*COLS):
            raise SystemExit('Incomplete sprite sheet')
        for a, b in zip(poses, poses[1:]):
            if not 0 < math.dist(a.position, b.position) < .15:
                raise SystemExit('Discontinuous camera path')
            if a.width > b.width or a.position[2] >= b.position[2]:
                raise SystemExit('Unexpected camera reversal')
        print(f'{FRAMES} camera poses, {FRAMES//(COLS*ROWS)} sheets')
    else:
        print(json.dumps([pose._asdict() for pose in poses], indent=2))
