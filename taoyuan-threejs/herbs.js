// The nursery is a rotated 4 by 3 bed. Coordinates below are local to one square.
// Build a whole planting into a single colored mesh so that a gust can cross the rows.
const herbGarden = (() => {
  const spacing = 1.59,
    scale = 0.935,
    angle = 0.69;
  const stem = 0x4e7639;
  const shift = ([x, y, z], a, d, h = 0, l = 0) => [
    x + d * cos(a) - l * sin(a),
    y + h,
    z + d * sin(a) + l * cos(a),
  ];
  const up = ([x, y, z], h) => [x, y + h, z];
  const twig = (a, b, r = 0.014, c = stem) => rod(a, b, r, c, r * 0.73, 5);
  // Distant pinpoints of pollen need fewer faces than the larger fruits.
  const bead = (p, r, c, h = 1) => oval(...p, r, r * h, r, c, r < 0.037 ? 5 : 8, 0, r < 0.037 ? 3 : 5);
  const spin = (count, fn, a = rnd(0, tau)) => {
    for (let i = 0; i < count; i++) fn(a + (i * tau) / count, i);
  };
  const positions = [
    [-0.34, -0.32],
    [0.32, -0.36],
    [-0.33, 0.35],
    [0.35, 0.3],
    [0.02, 0.01],
  ];
  function clumps(n, make) {
    for (let i = 0; i < n; i++) {
      const [x, z] = positions[i];
      make([x + rnd(-0.052, 0.052), 0.085, z + rnd(-0.048, 0.048)], rnd(0.87, 1.086), i);
    }
  }

  // A curved folded surface. Dark edges, a light midrib and the alternating
  // margin widths distinguish toothed leaves, long blades and lobed foliage.
  function blade(p, a, len, w, h, c, teeth = 0, bow = w * 0.8, vein = false) {
    const n = teeth ? 12 : 6;
    const curvature = rnd(-0.26, 0.26) * w;
    const middle = (t) => shift(p, a, len * t, h * t + sin(pi * t) * bow, curvature * sin(pi * t));
    const width = (t, i) =>
      w * pow(max(0, sin(t * pi)), 0.74) * (1 + (teeth && i % 2 ? -teeth : 0)) * (1.14 - 0.34 * t);
    const point = (t, k, i) =>
      shift(
        middle(t),
        a,
        teeth * k * k * w * 0.24 * sin(pi * t),
        -k * k * w * 0.236 * sin(t * pi),
        k * width(t, i),
      );
    let last;
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        tone = shade(c, -31 + 41 * t + 11 * sin(pi * t));
      const v = pt(...point(t, -1, i), shade(tone, -14));
      pt(...middle(t), shade(tone, 18));
      pt(...point(t, 1, i), shade(tone, -30));
      if (i) {
        quad(last, last + 1, v + 1, v);
        quad(last + 1, last + 2, v + 2, v + 1);
      }
      last = v;
    }
    if (!vein) return;
    const light = mix(c, 0xffefaa, 0.49);
    line(
      [0.02, 0.25, 0.5, 0.75, 0.95].map((t) => up(middle(t), 0.004)),
      0.009,
      light,
      0.0025,
      3,
    );
    for (let k of [-1, 1])
      for (let t of [0.22, 0.46, 0.63]) {
        twig(up(middle(t), 0.005), up(point(t + 0.17, k * 0.8, 2), 0.01), 0.0045, light);
      }
  }
  // Cupped petals are shaded from the throat to a rounded, brighter rim.
  function petal(p, a, r, w, h, c, curve = 0.02) {
    sheet(4, 4, (t, v) => {
      const k = v * 2 - 1;
      const sweep = pow(sin(t * pi * 0.912), 0.68) * w;
      const d = r * (t - 0.064 * t * k * k);
      pt(
        ...shift(p, a, d, h * t + curve * sin(pi * t) + k * k * 0.24 * sweep, sweep * k),
        shade(c, -38 + 64 * t - 11 * k + 9 * cos(k * pi)),
      );
    });
  }
  function rosette(p, num, len, w, h, c, tooth = 0) {
    spin(num, (a) => blade(p, a, len * rnd(0.75, 1.05), w, rnd(0.56, 1.13) * h, shade(c, rnd(-17, 18)), tooth));
  }
  function blossom(p, r, rays, c) {
    for (let j = 0; j < 2; j++) {
      spin(rays, (a) =>
        petal(
          up(p, j * r * 0.081),
          a,
          r * (1 - j * 0.28),
          (r * 3.44) / rays,
          r * (j * 0.22 + 0.18 + rnd(-0.08, 0.11)),
          shade(c, rnd(-17, 16) + j * 8),
          r * 0.16,
        ),
      );
    }
    bead(up(p, 0.036), r * 0.419, 0xe69025, 0.58);
    spin(8, (a) => bead(shift(p, a, r * 0.236, 0.059), r * 0.095, 0xffce44));
  }
  function fruit(p, r, h, c) {
    bead(p, r, c, h);
    bead(shift(p, 2.57, r * 0.78, r * h * 0.574), r * 0.232, 0xffce7d, 0.85);
  }

  function honeysuckle(plot) {
    // Two bent bamboo stakes, crossed rails and twining shoots.
    for (let side of [-1, 1]) {
      const b = [side * 0.54, 0, -0.17],
        t = [side * 0.47, 1.13, -0.32];
      rod(b, t, 0.044, 0xac753c, 0.034);
      for (let k of [0.52, 0.91]) pole(side * (0.54 - 0.062 * k), k, -0.17 - 0.13 * k, 0.048, 0.055, 0x694733);
    }
    for (let h of [0.56, 0.954])
      twig([-0.69, h, -0.17 - 0.13 * h], [0.69, h, -0.17 - 0.13 * h], 0.039, 0xbf8848);
    flush(plot);

    for (let j = 0; j < 4; j++) {
      let x = -0.474 + 0.319 * j,
        base = [x, 0.09, 0.17];
      rosette(base, 7, 0.28, 0.083, 0.29, 0x6b963c);
      const vine = (t) => [
        x + 0.104 * sin(10 * t + j),
        0.11 + t * (0.85 + 0.143 * sin(j * 2)),
        0.18 - 0.43 * t + 0.094 * cos(t * 12 + j),
      ];
      let last = base;
      for (let i = 1; i <= 9; i++) {
        const p = vine(i / 9),
          a = i * 1.97 + j;
        twig(last, p, 0.024, 0x507b3e);
        for (let k of [a, a + pi])
          blade(p, k, 0.216, 0.082, rnd(0.007, 0.128), pick([0x548440, 0x719c41, 0x91b94d]));
        if (i > 3 && (i % 2 || i === 8)) {
          const f = shift(p, a, 0.157, 0.089);
          twig(p, f, 0.011);
          for (let m of [-1, 1]) {
            const dir = a + m * 0.418;
            const color = (j + i + (m > 0)) % 3 ? 0xfffadc : 0xffb62c;
            const lip = shift(f, dir, 0.123, 0.118);
            rod(f, lip, 0.014, color, 0.036, 6);
            for (let k of [-1, 0, 1]) petal(lip, dir + k * 0.793, 0.122, 0.039, 0.074, color, 0.044);
            petal(lip, dir + 0.22, 0.086, 0.022, -0.047, color, 0.015);
            twig(lip, shift(lip, dir, 0.126, 0.045), 0.006, 0xe29129);
          }
        }
        last = p;
      }
    }
  }

  function salvia() {
    clumps(5, (b, s, j) => {
      rosette(b, 9, 0.354, 0.113, 0.252, 0x427b42, 0.18);
      for (let k = 0; k < 2; k++) {
        const a = 2 * j + pi * k,
          p = shift(b, a, 0.197, (k ? 0.76 : 1.044) * s);
        twig(b, p, 0.022, 0x964651);
        for (let i = 0; i < 3; i++) {
          const t = 0.16 + i * 0.085;
          const q = shift(b, a, 0.197 * t, p[1] * t);
          for (let m of [-1, 1]) blade(q, a + m * 1.33, 0.213, 0.081, 0.104, 0x60913f, 0.21);
        }
        for (let i = 0; i < 6; i++) {
          const t = 1 - i * 0.087,
            q = shift(b, a, 0.197 * t, (p[1] - 0.085) * t);
          const c = mix(0xb98de0, 0x5437a9, i / 5);
          spin(
            4,
            (dir) => {
              const lip = shift(q, dir, 0.066 + i * 0.005, 0.055);
              rod(q, lip, 0.024, 0x693483, 0.03, 4);
              petal(lip, dir, 0.051, 0.036, -0.009, shade(c, 19), 0.015);
              petal(lip, dir, 0.035, 0.029, 0.055, c, 0.023);
            },
            a + i * 0.72,
          );
        }
        bead(up(p, 0.082), 0.038, 0x9e61be, 1.41);
      }
    });
  }

  // Angelica: compound leaves and tiered branching umbels.
  function angelica() {
    clumps(5, (p, s, i) => {
      const tip = shift(p, i * 2, 0.115, (i === 4 ? 1.066 : 0.79) * s);
      twig(p, tip, 0.024, 0x7b8e4d);
      spin(6, (a) => {
        const root = up(p, rnd(0, 0.247));
        const end = shift(root, a, 0.372, 0.293);
        twig(root, end, 0.012);
        for (let k = 1; k <= 3; k++) {
          const j = shift(root, a, 0.09 * k, 0.071 * k);
          for (let m of [-1, 1]) blade(j, a + m * 1.041, 0.137, 0.048, 0.05, 0x629244, 0.38);
        }
        blade(end, a, 0.124, 0.043, 0.073, 0x87ad59, 0.4);
      });
      spin(9, (a, k) => {
        const head = shift(tip, a, k === 0 ? 0 : rnd(0.123, 0.22), k === 0 ? 0.164 : rnd(0.082, 0.133));
        twig(tip, head, 0.008, 0x97ac4c);
        bead(head, 0.075, 0xbfc574, 0.68);
        spin(7, (t) => bead(shift(head, t, 0.058, rnd(0.002, 0.035)), 0.032, 0xffedd1, 0.96));
        bead(up(head, 0.038), 0.039, 0xf7d783);
      });
    });
  }

  function goji() {
    const trunk = [0, 0.081, 0];
    spin(9, (a, i) => {
      const h = rnd(0.61, 0.924);
      const branch = (t) => shift(trunk, a, 0.647 * t, h * (1 - (1 - 1.42 * t) ** 2), 0.063 * sin(5 * t));
      line(
        Array.from({ length: 10 }, (_, i) => branch(i / 9)),
        0.03,
        0x8e633a,
        0.008,
      );
      for (let k = 2; k <= 8; k++) {
        const p = branch(k / 8);
        for (let m of [-1, 1])
          blade(
            p,
            a + m * rnd(0.39, 1.33),
            rnd(0.15, 0.266),
            0.044,
            rnd(-0.02, 0.17),
            pick([0x5b9239, 0x497738, 0x8cab42]),
          );
        if (k % 2 === 0 && k >= 4)
          for (let m of [-1, 1]) {
            const q = shift(p, a, 0.052, -0.062, m * 0.077);
            twig(p, q, 0.008);
            fruit(up(q, -0.073), 0.061, 1.78, m === 1 ? 0xd52416 : 0xf86124);
            bead(q, 0.032, 0x628539, 0.74);
          }
      }
    });
    rosette(trunk, 14, 0.38, 0.077, 0.324, 0x528238);
  }

  function chrysanthemum() {
    clumps(5, (b, s, i) => {
      for (let j = 0; j < 3; j++) {
        const a = i + (j * tau) / 3;
        const tip = shift(b, a, 0.169, (0.68 - 0.12 * j) * s);
        twig(b, tip, 0.017);
        for (let k = 0; k < 5; k++) {
          const f = k * 0.143;
          blade(
            shift(b, a, 0.169 * f, (tip[1] - 0.085) * f),
            a + 2.41 * k,
            0.238,
            0.092,
            0.113,
            pick([0x468245, 0x71a035, 0x81973b]),
            0.51,
          );
        }
        blossom(tip, rnd(0.134, 0.179), 13, pick([0xfcb323, 0xffcf37, 0xffb51c]));
      }
    });
  }

  function perilla() {
    clumps(5, (b, s, j) => {
      const tip = shift(b, 2.5 * j, 0.119, 0.835 * s);
      twig(b, tip, 0.025, 0x792f50);
      for (let i = 0; i < 5; i++) {
        const t = 0.15 + 0.15 * i,
          r = 0.346 - 0.027 * i;
        const base = shift(b, 2.5 * j, 0.119 * t, 0.835 * s * t);
        for (let m of [0, pi]) {
          const a = j * 0.73 + i * 1.57 + m;
          const p = shift(base, a, 0.067, 0.02);
          twig(base, p, 0.013, 0x932b52);
          blade(p, a, r, 0.54 * r, 0.035 + 0.024 * i, shade(0x962b5b, 9 * i - 18), 0.277, 0.11, true);
        }
      }
      if (j % 2 === 0) {
        let q = up(tip, 0.154);
        twig(tip, q, 0.012, 0x833447);
        for (let i = 0; i < 7; i++)
          bead(shift(q, 2.4 * i, 0.026, -i * 0.034), 0.019 + i * 0.002, 0xffc6d1, 1.45);
      }
    });
  }

  function bellflower() {
    clumps(5, (b, s, j) => {
      for (let i = 0; i < 3; i++) {
        const a = j * 1.17 + i * 2.094;
        const head = shift(b, a, 0.207, (0.712 - 0.091 * i) * s);
        twig(b, head, 0.016, 0x3a7655);
        for (let k = 1; k <= 5; k++) {
          const t = k * 0.135;
          blade(
            shift(b, a, 0.207 * t, (head[1] - 0.085) * t),
            a + 2.414 * k,
            0.225,
            0.057,
            0.093,
            pick([0x3f875f, 0x6aa75b, 0x437859]),
            0.123,
          );
        }
        if (i === 2) {
          // Angular inflated bud.
          oval(...up(head, 0.066), 0.071, 0.115, 0.072, 0x968ae8, 5, 0, 4);
          continue;
        }
        const r = 0.18 * s;
        const rim = (u, t) => {
          let d = (0.2 + t * 0.779) * r * (1 + 0.19 * cos(5 * u) * t);
          return shift(head, u, d, 0.141 * t + 0.049 * t * t * cos(u - a) + 0.023 * t * cos(5 * u));
        };
        sheet(30, 5, (t, v) =>
          pt(...rim(t * tau, v), shade(mix(0xe0d2fe, 0x6269eb, v), 17 * cos(t * tau * 5))),
        );
        spin(
          5,
          (u) => {
            line([rim(u, 0), rim(u, 0.52), rim(u, 1)], 0.006, 0x5143aa, 0.002, 3);
            twig(head, shift(head, u, 0.041, 0.136), 0.009, 0xffebb5);
          },
          0,
        );
        bead(up(head, 0.122), 0.034, 0xffcf62);
      }
    });
  }

  function peony() {
    clumps(5, (b, s, i) => {
      const p = shift(b, i * 2.418, 0.077, (i === 4 ? 0.89 : 0.609) * s);
      twig(b, p, 0.028, 0x714f38);
      spin(6, (a) => {
        const base = up(b, rnd(0.04, 0.295)),
          tip = shift(base, a, 0.154, 0.138);
        twig(base, tip, 0.016, 0x6d763d);
        for (let m = -1; m <= 1; m++)
          blade(
            tip,
            a + m * 0.77,
            m ? 0.182 : 0.228,
            0.069,
            rnd(0.023, 0.197),
            pick([0x4f893e, 0x387245, 0x6e993e]),
            0.09,
          );
      });
      const color = i % 2 ? 0xee647f : 0xfa91a2;
      for (let k = 0; k < 4; k++) {
        const r = 0.292 - 0.053 * k;
        spin(9 - k, (a) =>
          petal(
            up(p, k * 0.037),
            a,
            r,
            r * 0.613,
            0.111 + 0.021 * k + rnd(-0.032, 0.033),
            shade(color, rnd(-32, 10) - 6 * k),
            -0.044,
          ),
        );
      }
      spin(10, (a) => bead(shift(p, a, 0.052, 0.213), 0.025, 0xffc652, 1.51));
      const q = shift(b, i * 2.418 + 0.73, 0.26, 0.467 * s);
      twig(up(b, 0.112), q, 0.016);
      bead(q, 0.098, 0x558040);
      bead(up(q, 0.039), 0.084, 0xd94972, 1.12);
    });
  }

  function mugwort() {
    clumps(5, (b, s, j) => {
      const a = j * 1.43;
      const p = shift(b, a, 0.117, 0.629 * s);
      twig(b, p, 0.017, 0x79966c);
      for (let i = 0; i < 12; i++) {
        const f = 0.056 + i * 0.077,
          d = a + 2.4 * i;
        const base = shift(b, a, 0.117 * f, 0.629 * s * f);
        const r = 0.345 - f * 0.104;
        // Silver-green, deeply divided leaves with a paler raised midrib.
        const color = pick([0x79a17b, 0xa8c78c, 0x98b985, 0x68a081]);
        blade(base, d, r, 0.078, 0.12, color, 0.77, 0.047, true);
        for (let m of [-1, 1])
          for (let k = 0; k < 3; k++) {
            const q = shift(base, d, (k + 1) * r * 0.18, 0.048 + k * 0.03);
            blade(q, d + m * (1.14 - 0.156 * k), 0.146 - 0.013 * k, 0.035, 0.063, shade(color, 8 * k));
          }
      }
    });
  }

  function ginseng() {
    clumps(4, (b, s, i) => {
      const head = shift(b, i * 1.25, 0.047, s * 0.452);
      twig(b, head, 0.021, 0x64833e);
      spin(4, (a) => {
        const p = shift(head, a, 0.184, 0.028);
        twig(head, p, 0.012);
        for (let k = -2; k <= 2; k++) {
          const r = 0.247 - 0.042 * abs(k);
          blade(
            p,
            a + k * 0.644,
            r,
            r * 0.289,
            0.009 - 0.039 * abs(k),
            pick([0x579132, 0x80b741, 0x68a31c]),
            0.132,
            0.057,
            true,
          );
        }
      });
      const base = up(head, 0.196 * s);
      twig(head, base, 0.016, 0x709437);
      for (let k = 0; k < 13; k++) {
        const f = sqrt(k / 13),
          d = k * 2.4;
        const q = shift(base, d, 0.166 * f, 0.201 - 0.127 * f * f);
        twig(base, q, 0.006, 0xb8722e);
        fruit(q, rnd(0.043, 0.058), 0.94, pick([0xb81512, 0xff5730, 0xeb2014]));
      }
    });
  }

  function mint() {
    clumps(5, (b, s, i) => {
      spin(
        3,
        (a, j) => {
          const h = s * (0.633 - j * 0.123),
            p = shift(b, a, 0.186, h);
          twig(b, p, 0.018, 0x4f854c);
          for (let k = 1; k <= 5; k++) {
            const t = k * 0.197,
              q = shift(b, a, 0.186 * t, h * t);
            for (let m of [0, pi]) {
              const r = 0.227 - k * 0.012;
              blade(
                q,
                a + pi * k * 0.5 + m,
                r,
                r * 0.445,
                0.037 + 0.012 * k,
                shade(pick([0x117852, 0x26984a, 0x4cad5a]), k * 5 - 7),
                0.23,
                0.051,
                true,
              );
            }
            if (k >= 3 && j === 0) spin(7, (u) => bead(shift(q, u, 0.054, 0.025), 0.025, 0xe0c5ef, 1.22));
          }
        },
        i,
      );
    });
  }

  function dandelion() {
    clumps(5, (b, s, i) => {
      rosette(b, 13, 0.367, 0.068, 0.154, 0x73a036, 0.62);
      spin(
        3,
        (a, j) => {
          const tip = shift(b, a, 0.196, (j === 0 ? 0.586 : 0.287 + rnd(0, 0.143)) * s);
          twig(b, tip, 0.012, 0x74953b);
          if (j === 0 && i !== 4) {
            bead(tip, 0.084, 0xe9dabe);
            // Open parachutes make up the translucent-looking seed head.
            for (let k = 0; k < 44; k++) {
              const u = k * 2.4,
                f = k / 22 - 1,
                r = 0.136;
              const q = shift(tip, u, r * sqrt(1 - f * f), r * f);
              twig(tip, q, 0.005, 0xfff3d0);
              bead(q, rnd(0.015, 0.031), 0xfffae6, 0.887);
            }
          } else blossom(tip, rnd(0.111, 0.146), 15, 0xffcc16);
        },
        i,
      );
    });
  }

  const rows = [
    [
      ['金银花', honeysuckle],
      ['丹参', salvia],
      ['当归', angelica],
      ['枸杞', goji],
    ],
    [
      ['菊花', chrysanthemum],
      ['紫苏', perilla],
      ['桔梗', bellflower],
      ['芍药', peony],
    ],
    [
      ['艾草', mugwort],
      ['人参', ginseng],
      ['薄荷', mint],
      ['蒲公英', dandelion],
    ],
  ];
  const plots = [];
  function bedSurface() {
    // A raised earth bed with a narrow strip of unplanted soil on each side.
    sheet(16, 16, (t, v, i, j) => {
      const x = (t - 0.5) * 1.495,
        z = (v - 0.5) * 1.495;
      const edge = min(i, j, 16 - i, 16 - j);
      const y = edge === 0 ? 0.011 : rnd(0.063, 0.093);
      const c = edge === 0 ? 0x513626 : edge === 1 ? 0xa76232 : 0x814925;
      const shadow = clamp(1.51 - hypot(x * 0.92, z + 0.065) * 1.95);
      pt(x + rnd(-0.023, 0.023), y, z + rnd(-0.022, 0.022), shade(c, rnd(-11, 11) - shadow * 39));
    });
    for (let i = 0; i < 45; i++) {
      const x = rnd(-0.651, 0.651),
        z = rnd(-0.651, 0.651);
      oval(
        x,
        0.081,
        z,
        rnd(0.027, 0.06),
        0.023,
        0.034,
        pick([0x663822, 0xad713c, 0xb58652, 0x723819]),
        5,
        rnd(0, pi),
        2,
      );
    }
  }
  // The film's yellow butterfly follows a closed path through the planting beds.
  function butterfly(bed) {
    const body = group(0, 0, 0, 0, 1.34, bed);
    oval(0, 0, 0, 0.01, 0.012, 0.048, 0x603915);
    oval(0, 0.005, -0.04, 0.012, 0.013, 0.015, 0x5d3826);
    for (const s of [-1, 1])
      line([[0, 0.006, -0.043], [s * 0.013, 0.023, -0.069], [s * 0.023, 0.025, -0.076]], 0.0018, ink);
    flush(body);
    const wings = [-1, 1].map((s) => {
      const wing = group(0, 0, 0, 0, 1, body);
      oval(s * 0.044, 0, 0.019, 0.041, 0.006, 0.033, 0xffca51, s * 0.16, 10);
      oval(s * 0.053, 0.004, -0.025, 0.056, 0.008, 0.039, 0xffdf72, s * 0.45, 10);
      oval(s * 0.066, 0.012, -0.031, 0.007, 0.002, 0.006, 0xc87432);
      flush(wing);
      return wing;
    });
    const path = new T.CatmullRomCurve3(
      [[2.48, 1.15, 0.14], [1.02, 0.92, -0.04], [-0.57, 1.31, 0.35], [-2.32, 0.96, 0.05],
       [-1.61, 1.44, -1.32], [0.14, 1.63, -1.49], [2.38, 1.22, -1.37], [2.92, 1.29, -0.55]]
        .map((p) => new V(...p)), true,
    );
    const ahead = new V();
    motion((t) => {
      const u = (t / 16) % 1;
      path.getPoint(u, body.position);
      path.getPoint((u + 0.001) % 1, ahead).sub(body.position);
      body.position.y += 0.062 * sin(5.3 * t) + 0.017 * sin(13.2 * t);
      body.rotation.set(0.14 * sin(6 * t), atan2(-ahead.x, -ahead.z), 0.2 * cos(4.23 * t), 'YXZ');
      wings[1].rotation.z = 0.58 + 0.65 * sin(27 * t + 1.4 * sin(5 * t));
      wings[0].rotation.z = -wings[1].rotation.z;
    });
  }
  function create(x, z) {
    const previousSeed = seed;
    const bed = group(x, 0.022, z, angle, scale);
    const material = paints.clone();
    material.onBeforeCompile = (shader) => {
      shader.uniforms.time = breeze;
      shader.vertexShader =
        'uniform float time;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        vec3 world=(modelMatrix*vec4(position,1.)).xyz;
        float t=time*1.94-world.x*.55+world.z*.42;
        float weight=max(position.y-.15,0.);
        float ripple=sin(t*.77+world.x*2.1+world.z*.81);
        float wind=.83+.26*sin(t*.36);
        transformed.xz+=vec2(.056,.023)*weight*(weight+.13)*wind*(sin(t)+.25*sin(t*2.18)+.25*ripple);
        transformed.y+=weight*(.008*sin(t*1.65+world.x*3.8)+.009*ripple);
      `,
        );
    };
    for (const [row, cells] of rows.entries()) {
      for (const [col, [name, plant]] of cells.entries()) {
        seed = 34614 + 87 * row + col;
        const u = (col - (cells.length - 1) * 0.5) * spacing;
        const v = (row - (rows.length - 1) * 0.5) * spacing;
        const plot = group(u, 0, v, 0, 1, bed);
        plot.name = name;
        const center = plot.localToWorld(new V());
        shadeGround(center.x, center.z, 1.49, 1.37, 0.67, -angle);
        bedSurface();
        // Paint the soil separately from the flexible foliage.
        flush(plot);
        const clump = group(0, -0.004, -0.028, 0, 1, plot);
        clump.scale.set(0.929, 0.91, 0.804);
        plant(clump);
        const crop = flush(clump);
        crop.material = material;

        const plaque = document.createElement('span');
        plaque.className = 'herb-name';
        plaque.textContent = name;
        $('#herbLabels').append(plaque);
        plots.push({ name, plot, center, plaque });
      }
    }
    butterfly(bed);
    seed = previousSeed;
  }
  // Reproject only when the view changes. Leave the landscape free of labels
  // outside the herb view. At low angles where labels overlap, hide them.
  const tmp = new V();
  const lastCamera = new T.Matrix4();
  let lastUnit = 0,
    lastWidth = 0,
    lastHeight = 0;
  function updateLabels(active) {
    const panel = $('#herbLabels');
    if (!active) {
      if (!panel.hidden) panel.hidden = true;
      return;
    }
    const unit = (innerHeight * camera.zoom) / (2 * camera.top);
    if (
      !panel.hidden &&
      lastUnit === unit &&
      lastWidth === innerWidth &&
      lastHeight === innerHeight &&
      lastCamera.equals(camera.matrixWorld)
    )
      return;
    lastUnit = unit;
    lastWidth = innerWidth;
    lastHeight = innerHeight;
    lastCamera.copy(camera.matrixWorld);

    const font = clamp(unit * 0.171, 11.5, 28);
    // Anchor each name towards the viewer, so it stays on the near edge when
    // orbiting. Compress that offset a little as the viewing angle gets lower.
    const offset = unit * scale * (0.482 * camera.matrixWorld.elements[9] - 0.067);
    panel.style.fontSize = font + 'px';
    const visible = [];
    for (const { center, plaque, name } of plots) {
      tmp.copy(center).project(camera);
      const x = innerWidth * (tmp.x + 1) * 0.5,
        y = innerHeight * (1 - tmp.y) * 0.5 + offset;
      const halfWidth = (name.length * 0.54 + 0.81) * font;
      const canFit = x > halfWidth && x < innerWidth - halfWidth && y > font && y < innerHeight - font;
      const collide = visible.some((r) => abs(r.x - x) < r.w + halfWidth + 3 && abs(r.y - y) < font * 1.66);
      plaque.hidden = !canFit || collide;
      if (plaque.hidden) continue;
      plaque.style.left = x.toFixed(2) + 'px';
      plaque.style.top = y.toFixed(2) + 'px';
      visible.push({ x, y, w: halfWidth });
    }
    panel.hidden = false;
  }
  return { create, plots, updateLabels };
})();
