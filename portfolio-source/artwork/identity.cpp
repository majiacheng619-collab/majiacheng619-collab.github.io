// My site mark uses the same thirteen vertices as identity.py.
// Orthographic ray marching with refraction, dispersion and studio lighting.
// Output is a binary PPM stream. See docs/DEVELOPMENT.md for export commands.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <string>
#include <vector>
using namespace std;
constexpr double W = 595.2756;
enum class Surface { Print, Light, Dark };
Surface surface;
double H, spread, limit, fineWidth, fineBottom;
double center, cy, scaleM, tilt = -.30, yaw, roll;
inline double sat(double x) {
  return clamp(x, 0., 1.);
}
inline double sq(double a) {
  return a * a;
}
inline double bell(double a) {
  return exp(-a * a);
}
inline double smooth(double a, double b, double t) {
  double x = sat((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}
struct V {
  double x, y, z;
  V(double x = 0, double y = 0, double z = 0) : x(x), y(y), z(z) {}
  V operator+(V b) const { return {x + b.x, y + b.y, z + b.z}; }
  V operator-(V b) const { return {x - b.x, y - b.y, z - b.z}; }
  V operator*(double b) const { return {x * b, y * b, z * b}; }
  V operator*(V b) const { return {x * b.x, y * b.y, z * b.z}; }
  double dot(V b) const { return x * b.x + y * b.y + z * b.z; }
  double length() const { return sqrt(dot(*this)); }
  V unit() const { return *this * (1. / max(1.e-15, length())); }
};
V mix(V a, V b, double t) {
  return a * (1 - t) + b * t;
}
V white(1, 1, 1);
V hex(int v) {
  return V((v >> 16) & 255, (v >> 8) & 255, v & 255) * (1. / 255);
}
V rx(V p, double a) {
  double s = sin(a), c = cos(a);
  return {p.x, c * p.y - s * p.z, s * p.y + c * p.z};
}
V ry(V p, double a) {
  double s = sin(a), c = cos(a);
  return {c * p.x + s * p.z, p.y, -s * p.x + c * p.z};
}
V rz(V p, double a) {
  double s = sin(a), c = cos(a);
  return {c * p.x - s * p.y, s * p.x + c * p.y, p.z};
}
V toLocal(V p) {
  return rx(ry(rz(p, -roll), -yaw), -tilt);
}
V world(V p) {
  return rz(ry(rx(p, tilt), yaw), roll);
}
constexpr int N = 13;
V raw[N] = {{0, 27},  {12, 4},  {18, 4},  {20, 16}, {30, 4},  {36, 4}, {39, 27},
            {32, 27}, {30, 13}, {19, 27}, {16, 27}, {13, 13}, {6, 27}};
// The signed distance to this polygon is also used for the soft contact shadow.
V points[N], edges[N];
double invL[N];
void setup() {
  for (int i = 0; i < N; ++i)
    points[i] = V(raw[i].x - 19.5, 15.5 - raw[i].y, 0) * scaleM;
  for (int i = 0; i < N; ++i) {
    edges[i] = points[(i + 1) % N] - points[i];
    invL[i] = 1 / edges[i].dot(edges[i]);
  }
}
inline double poly(double x, double y) {
  double dist = 1e9;
  bool inside = false;
  for (int i = 0; i < N; ++i) {
    double dx = x - points[i].x, dy = y - points[i].y;
    double ex = edges[i].x, ey = edges[i].y;
    double h = sat((ex * dx + ey * dy) * invL[i]);
    dist = min(dist, sq(dx - h * ex) + sq(dy - h * ey));
    if ((points[i].y > y) != (points[(i + 1) % N].y > y) && dx < (dy * ex) / ey)
      inside = !inside;
  }
  return (inside ? -1 : 1) * sqrt(dist);
}
double sdf(V p) {
  double a = poly(p.x, p.y) + 1.95;
  double z = abs(p.z) - (4.7 - .00063 * (p.x * p.x + p.y * p.y));
  return min(0., max(a, z)) + sqrt(sq(max(0., a)) + sq(max(0., z))) - 3.5;
}
V normal(V p) {
  const V a(.055, 0, 0), b(0, .055, 0), c(0, 0, .055);
  return V(sdf(p + a) - sdf(p - a), sdf(p + b) - sdf(p - b), sdf(p + c) - sdf(p - c)).unit();
}
V daylight(double x, double y, double blur) {
  double a = smooth(0, 567, x);
  V c = mix(hex(0xe4edff), hex(0xdaedff), a);
  c = mix(c, hex(0xb5c2f0), .64 * bell((x - 533) / 104) * bell((y + 18) / 84));
  c = mix(c, hex(0x8dddfd), .67 * bell((x - 606) / 83) * bell((y - 31) / 80));
  c = mix(c, hex(0xe8e8ff), .91 * bell((x - 321) / 145) * bell((y - 131) / 93));
  double w = blur + 0.27;
  auto wave = [&](double d, double width, V col, V back, double strength) {
    double b = smooth(-w, w, d), shine = 1 / (1 + blur * .5);
    c = mix(c, col, strength * bell((d + w * 1.8) / (width * 1.5)) * .52 * (1 - b));
    c = mix(c, back, strength * b * bell((d - 3) / (width + w)));
    c = mix(c, white, strength * .84 * bell((d + 1.1) / (6 + w)) * (1 - b));
    c = mix(c, white, shine * bell((d - .13) / .43) * .98 * strength);
  };
  double off = (x - 295) / 295;
  double l = 22 + .00038 * sq(x - 411) - .465 * (x - 267);
  wave(y - (l + 1), 46, hex(0xb6edff), hex(0xaadfff), .64);
  wave(y - (l + 12), 64, hex(0x86ccff), hex(0x006deb), .84);
  wave(y - (l + 22), 44, hex(0xb5e4ff), hex(0x002fd7), .83);
  wave(y - (l + 42), 28, hex(0xbadfff), hex(0xdff9ff), .96);
  wave(y - (l + 53), 32, hex(0x7d8fec), hex(0x4260ee), .98);
  wave(y - (184. - .00195 * sq(x - 120)), 38, hex(0xc4dfff), hex(0x2776e9), .92);
  wave(y - (200. - .00178 * sq(x - 97)), 58, hex(0x94affd), hex(0xb6d9ff), .86);
  c = mix(c, hex(0x8bb7ff), .24 * bell((x - 48) / 170) * bell((y - 86) / 69));
  c = mix(c, hex(0xe4e3ff), .62 * bell((x - 555) / 150) * bell((y - 145) / 20));
  c = mix(c, white, .15 + .42 * sq(off));
  c = mix(c, hex(0x4364f5), .54 * bell((x - 570) / 140) * bell((y + 13) / 63));
  c = mix(c, white, .38 * bell((x - 61) / 175) * bell((y - 156) / 92));
  return c;
}
V midnight(double x, double y, double blur) {
  const double u = (x - 295.) / 295;
  V c = mix(hex(0x030409), hex(0x060e21), bell(u));
  c = mix(c, hex(0x0c378a), .73 * bell((x - 300) / 123) * bell((y - 56) / 90));
  const double w = blur + .35;
  auto glow = [&](double d, double width, V tint, double intensity) {
    double z = max(.1, width + w);
    double g = bell(d / z);
    c = mix(c, tint, intensity * g * (d < 0 ? .74 : 1));
    c = mix(c, white, sat(intensity * .7 / (1 + w)) * bell(d / (.48 + w)));
  };
  double v = 82.4 - .35 * (x - 249.) - .0012 * sq(x - 298.);
  glow(y - v + 37., 42., hex(0x083388), .68 * bell(u * 2.1));
  glow(y - v + 26., 11., hex(0x196ffd), .84 * bell(u * 2.1));
  glow(y - v + 23., 4., hex(0x73dffe), .98 * bell(u * 2.25));
  glow(y - v + 21., 1.2, hex(0xffffff), .92 * bell(u * 2.45));
  glow(y - v + 5., 13., hex(0x1163ff), .99 * bell(u * 2.2));
  glow(y - v - 26., 18., hex(0x3b60ff), .9 * bell(u * 1.95));
  glow(y - v - 28., 1.2, hex(0x94d3ff), .8 * bell(u * 2.25));
  glow(y - (148. - .00156 * sq(x - 146)), 5., hex(0x5f39fb), .85 * bell(u * 1.65));
  glow(y - (161. - .0015 * sq(x - 140)), 6., hex(0x2885ff), .72 * bell(u * 1.76));
  c = mix(c, hex(0x010309), smooth(.45, 1.07, abs(u)));
  return c;
}
V paper(double x, double y, double blur) {
  double a = smooth(90, 589, x);
  V c = mix(hex(0xf9fcff), hex(0xcee2ff), a);
  c = mix(c, hex(0xb5c2f0), .64 * bell((x - 533) / 104) * bell((y + 18) / 84));
  c = mix(c, hex(0x8dddfd), .67 * bell((x - 606) / 83) * bell((y - 31) / 80));
  c = mix(c, hex(0xe8e8ff), .91 * bell((x - 321) / 145) * bell((y - 131) / 93));
  double w = blur + 0.27;
  auto wave = [&](double d, double width, V col, V back, double strength) {
    double b = smooth(-w, w, d), shine = 1 / (1 + blur * .5);
    c = mix(c, col, strength * bell((d + w * 1.8) / (width * 1.5)) * .52 * (1 - b));
    c = mix(c, back, strength * b * bell((d - 3) / (width + w)));
    c = mix(c, white, strength * .84 * bell((d + 1.1) / (6 + w)) * (1 - b));
    c = mix(c, white, shine * bell((d - .13) / .43) * .98 * strength);
  };
  double active = smooth(285, 537, x);
  double l = 144 - .0074 * sq(x - 309);
  wave(y - l, 22, hex(0x8be5fc), hex(0x6dc8fe), active * .78);
  wave(y - (l + 7), 13, hex(0x58d5f3), hex(0x3179f3), active * .85);
  wave(y - (136 - .00395 * sq(x - 318)), 53, hex(0x6b9df2), hex(0x234abd), active);
  wave(y - (146 - .00319 * sq(x - 339)), 22, hex(0x0e51bf), hex(0x5798ff), active);
  wave(y - (137 - .00249 * sq(x - 366)), 13, hex(0xa6a8ff), hex(0xc4f4ff), active);
  wave(y - (134 - .00208 * sq(x - 373)), 38, hex(0xafd8fc), hex(0x6770e5), active);
  c = mix(c, white, .64 - .42 * smooth(312, 649, x));
  c = mix(c, hex(0xa3d9ff), .46 * bell((x - 131) / 182) * bell((y - 128) / 32));
  c = mix(c, hex(0x377cfa), .49 * bell((x - 25) / 137) * bell((y - 167) / 34));
  c = mix(c, hex(0xb1beff), .58 * bell((x - 260) / 123) * bell((y - 164) / 34));
  c = mix(c, hex(0xb7d5ff), .7 * bell((x - 493) / 211) * bell((y - 165) / 34));
  c = mix(c, white, smooth(137, 193, y));
  return c;
}
V studio(double x, double y, double blur = 0) {
  switch (surface) {
  case Surface::Print:
    return paper(x, y, blur);
  case Surface::Light:
    return daylight(x, y, blur);
  case Surface::Dark:
    return midnight(x, y, blur);
  }
  return white;
}
V reflect(V d, V n) {
  return d - n * (2 * d.dot(n));
}
V env(V v, V p) {
  // Long rectangular studio sources, dark cards, and a soft ground.
  V w = world(v);
  p = world(p);
  if (w.z < -.1) {
    double h = (43 + p.z) / (-w.z);
    return studio(center + p.x + w.x * h, cy - p.y - w.y * h, 1.7);
  }
  double y = w.y + .0018 * p.y;
  V c = mix(hex(0x1b3c86), hex(0xb1e2ff), smooth(-.38, .6, y));
  c = mix(c, hex(0x162e79), smooth(.47, .52, w.z) * smooth(.76, .73, w.z));
  double line = w.x - .55 * y;
  c = mix(c, hex(0x0b1d49), .97 * smooth(.18, .2, line) * smooth(.38, .364, line));
  c = mix(c, hex(0x243f8a), .93 * smooth(-.68, -.64, line) * smooth(-.49, -.52, line));
  c = mix(c, white * 1.36, .91 * bell((line + .25) / .14));
  c = mix(c, white * 1.7, .98 * bell((line + .42) / .02));
  c = mix(c, white * 1.52, .99 * bell((line - .44) / .055));
  c = mix(c, white * 1.48, smooth(.6, .63, y) * smooth(.98, .91, y));
  c = mix(c, white * 1.27, smooth(-.89, -.86, y) * smooth(-.76, -.78, y));
  c = mix(c, hex(0xaabefe), .84 * bell((w.x - .89) / .055));
  return c;
}
V transmit(V d, V n, double eta, double &f) {
  double cosi = sat(-n.dot(d)), k = 1 - eta * eta * (1 - cosi * cosi);
  if (k <= 0) {
    f = 1;
    return reflect(d, n);
  }
  double r = (1 - eta) / (1 + eta);
  f = r * r + (1 - r * r) * pow(1 - cosi, 5);
  return d * eta + n * (eta * cosi - sqrt(k));
}
bool march(V &p, V d, double sign, double lim) {
  double depth = 0;
  for (int i = 0; i < 64 && depth < lim; i++) {
    double a = sign * sdf(p);
    if (a < .004)
      return true;
    a = max(.001, a * .92);
    depth += a;
    p = p + d * a;
  }
  return false;
}
// Split the reflected and transmitted rays at each boundary, including internal reflection.
V glass(V p, V d, double ior) {
  V n = normal(p), gloss = env(reflect(d, n), p);
  double fr = 0;
  d = transmit(d, n, 1 / ior, fr);
  V accum = gloss * fr, through = white * (1 - fr);
  p = p + d * .025;
  for (int bounce = 0; bounce < 6; bounce++) {
    V before = p;
    if (!march(p, d, -1., 124.))
      break;
    n = normal(p) * (-1);
    double len = (p - before).length();
    V exitRay = transmit(d, n, ior, fr);
    V point = world(p);
    double z = sat(.39 + point.y * .013 + point.x * .004);
    V absorb(.013, .005, .002);
    double k = .98 - .6 * z;
    through = through * V(exp(-len * k * absorb.x), exp(-len * k * absorb.y), exp(-len * k * absorb.z));
    if (fr < .999) {
      V light = env(exitRay, p);
      accum = accum + through * light * (1 - fr);
      through = through * fr;
    }
    if (through.y < .012)
      break;
    d = reflect(d, n);
    p = p + d * .04;
  }
  accum = accum + through * hex(0x2152b8) * .45;
  double band = gloss.x;
  if (surface == Surface::Dark)
    return accum + V(.062, .079, .12) * band + V(.035, .077, .185) * bell((p.x + 13.) / 44.);
  return accum + V(.02, .025, .035) * band;
}
V scene(double x, double y) {
  V c = studio(x, y);
  if (x > center - spread && x < center + spread && y < limit) {
    double a = x - center, b = cy - y;
    V dir = toLocal(V(0, 0, -1)), p = toLocal({a, b, 80});
    double travel = (p.z - 9) / (-dir.z);
    p = p + dir * travel;
    V shadow = toLocal({a - 4, b + 9, 0});
    shadow = shadow + dir * (shadow.z / (-dir.z));
    double dist = poly(shadow.x, shadow.y);
    if (surface == Surface::Dark) {
      c = mix(c, hex(0x000a20), .5 * bell(max(dist, 0.) / 13));
      c = mix(c, hex(0x3b7af8), .18 * bell((dist - 3) / 5) * smooth(1, 12, (-b + .3 * a)));
      c = mix(c, hex(0x188aff), .14 * bell((dist - 6) / 4) * smooth(1, 17, (-b + .3 * a)));
    } else {
      c = mix(c, hex(0x123b9d), .19 * bell(max(dist, 0.) / 11));
      c = mix(c, hex(0x89c5fa), .42 * bell((dist - 3) / 3) * smooth(1, 12, (-b + .3 * a)));
      c = mix(c, white, .17 * bell((dist - 6) / 2.6) * smooth(1, 17, (-b + .3 * a)));
    }
    if (abs(a) < (surface == Surface::Print ? 86 : 121) && y < (surface == Surface::Print ? 122 : 142) &&
        march(p, dir, 1, 20)) {
      V q = glass(p, dir, 1.48);
      if (abs(normal(p).z) < .996)
        q = {glass(p, dir, 1.476).x, q.y, glass(p, dir, 1.485).z};
      c = q;
    }
  }
  // Align the frosted panel with the statistics in the A4 layout.
  if (surface == Surface::Print && y > 72) {
    double dx = abs(x - W / 2.) - (W / 2. - 30 - 15), dy = abs(y - 141.) - (29. - 15);
    double t = min(0., max(dx, dy)) + sqrt(sq(max(0., dx)) + sq(max(0., dy))) - 15.;
    if (t >= 0) {
      double s = bell(t / (5 + 2.8 * smooth(129, 153, y))) * .1 + .06 * bell(t / 1.3);
      c = mix(c, hex(0x244676), s);
    } else {
      double dep = -t;
      V inner = studio(x + (W / 2 - x) * .048, y - 7. + (y - 141) * .23, 12.);
      double w = smooth(12., 0., dep);
      V ref = studio(x + .36 * w * (W / 2 - x), y + w * 2.12 * (141 - y), 2.);
      c = mix(inner, white, .63 + .054 * sin(x / 82.));
      c = mix(c, ref, .67 * w);
      c = mix(c, white, .47 * bell((dep - 5.) / 3.4));
      c = mix(c, hex(0x2b65c5), .13 * bell((dep - 1.8) / .75));
      c = mix(c, white, .91 * bell((dep - .56) / .72));
      c = mix(c, white, (.72 - .50 * smooth(127., 155., y)) * bell(dep / 4));
    }
  }
  return c;
}
int main(int argc, char **argv) {
  if (argc != 3) {
    fprintf(stderr, "Usage: identity light|dark|print WIDTH\n");
    return 1;
  }
  int nx = atoi(argv[2]);
  if (nx < 320 || nx > 7200)
    return 1;
  string mode = argv[1];
  if (mode == "print") {
    surface = Surface::Print;
    H = 198;
    spread = 120;
    limit = 148;
    fineWidth = 80;
    fineBottom = 107;
    center = 490;
    cy = 54;
    scaleM = 2.95;
    yaw = -.16;
    roll = .085;
  } else {
    if (mode != "light" && mode != "dark")
      return 1;
    surface = mode == "dark" ? Surface::Dark : Surface::Light;
    H = 137;
    spread = 146;
    limit = 180;
    fineWidth = 105;
    fineBottom = 137;
    center = W * .5;
    cy = 65;
    scaleM = 4.;
    yaw = -.18;
    roll = .08;
  }
  int ny = round(nx * H / W), ss = 3;
  setup();
  vector<unsigned char> pixels(nx * ny * 3);
#pragma omp parallel for schedule(dynamic, 2) num_threads(2)
  for (int y = 0; y < ny; y++)
    for (int x = 0; x < nx; x++) {
      V c;
      int rays =
          (x * W / nx > center - fineWidth && x * W / nx < center + fineWidth && y * H / ny < fineBottom)
              ? ss
              : min(ss, 2);
      for (int i = 0; i < rays; i++)
        for (int j = 0; j < rays; j++) {
          c = c + scene((x + (i + .5) / rays) * W / nx, (y + (j + .5) / rays) * H / ny);
        }
      c = c * (255. / (rays * rays));
      int k = (y * nx + x) * 3;
      pixels[k] = clamp(c.x + .5, 0., 255.);
      pixels[k + 1] = clamp(c.y + .5, 0., 255.);
      pixels[k + 2] = clamp(c.z + .5, 0., 255.);
    }
  printf("P6\n%d %d\n255\n", nx, ny);
  fwrite(pixels.data(), 1, pixels.size(), stdout);
}
