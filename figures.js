// Figure animate: uno scheletro 2D con cinematica inversa. Ogni esercizio è una lista di pose.
// Coordinate: 200 x 148, pavimento a y=121 circa. Angoli in gradi, 0 = destra, 90 = alto.
const FIG = (() => {
  const LT = 36, LU = 19, LF = 19, LQ = 29, LS = 29, rad = Math.PI / 180;
  const dir = (a, l) => [Math.cos(a * rad) * l, -Math.sin(a * rad) * l];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  function ik(o, t, l1, l2, s) {
    let dx = t[0] - o[0], dy = t[1] - o[1], d = Math.hypot(dx, dy) || .01, m = l1 + l2 - .05;
    const ux = dx / d, uy = dy / d;
    if (d > m) { d = m; t = [o[0] + ux * d, o[1] + uy * d]; }
    if (d < Math.abs(l1 - l2) + .5) d = Math.abs(l1 - l2) + .5;
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * Math.min(1, (m - d) / m / .05) ** 2; // quasi teso = dritto
    return [[o[0] + ux * a + uy * h * s, o[1] + uy * a - ux * h * s], t];
  }
  // pose di base
  const B = {
    stand: {p:[92,64], t:90, A:[95,121], B:[89,121], H:[97,66], I:[88,66]},
    sit:   {p:[80,89], t:90, A:[108,121], B:[105,121], H:[101,84], I:[99,85]},
    front: {p:[100,63], t:90, A:[107,121], B:[93,121], H:[113,66], I:[87,66], hw:4.5, sw:9, ea:1, eb:-1, fr:1, fa:-20, fb:200},
    fsit:  {p:[100,88], t:90, A:[111,121], B:[89,121], Ka:[111,95], Kb:[89,95], H:[111,88], I:[89,88], hw:5, sw:9, ea:1, eb:-1, fr:1, fa:-20, fb:200},
    sup:   {p:[100,114], t:180, A:[157,117], B:[157,118], H:[102,118], I:[101,119], fa:80, fb:80},
    pro:   {p:[100,113], t:180, A:[157,115], B:[157,117], H:[27,117], I:[28,119], fa:-20, fb:-20},
    quad:  {p:[118,88], t:172, A:[146,117], B:[147,118], H:[82,119], I:[84,119], ka:-1, kb:-1, fa:0, fb:0, ea:1, eb:1},
    plank: {p:[108.5,104.5], t:172.8, A:[166,111], B:[167,111], H:[54,119], I:[56,119], ea:1, eb:1, fa:-75, fb:-75},
    side:  {p:[98,109], t:180, A:[155,111], B:[132,119], Kb:[122,113], H:[99,113], I:[26,118], fa:-20, fb:-20},
    floor: {p:[70,115], t:96, A:[127,117], B:[128,118], H:[60,118], I:[62,118], fa:88, fb:88},
    hook:  {p:[100,114], t:180, A:[130,120], B:[135,120], H:[102,118], I:[101,119], fa:0, fb:0}
  };
  const chair = {k:'chair', x:80}, mat = {k:'mat'}, table = (x, y = 72) => ({k:'table', x, y}), wall = x => ({k:'wall', x});
  const band = (...j) => ({k:'band', j}), ring = (a, b, o = 0) => ({k:'ring', a, b, o});
  const stairs = n => ({k:'stairs', n});
  // b: posa di base, k: pose successive (variazioni), o: oggetti, z: riquadro [x,y,larghezza], c: 1 = ciclo, w: attese
  const F = {
    M1: {b:'stand', k:[{p:[98,72],t:80,A:[118,121],B:[70,121],H:[138,42],I:[138,45]}, {p:[104,73],t:78,A:[118,121],B:[70,121],H:[138,46],I:[138,49]}], o:[wall(140)]},
    M2: {b:'stand', k:[{p:[98,70],t:82,A:[116,121],B:[82,121],H:[138,42],I:[138,45]}, {p:[101,80],t:82,A:[116,121],B:[82,121],H:[138,52],I:[138,55]}], o:[wall(140)]},
    M3: {b:'floor', k:[{t:88,H:[104,100],I:[103,101],fa:78,fb:78}, {t:98,H:[98,99],I:[97,100],fa:104,fb:104}], o:[mat, {k:'towel', a:'H', b:'Ta'}]},
    M4: {b:'sup', k:[{A:[150,86],H:[92,88],I:[90,89],fa:120}, {A:[118,59],H:[84,80],I:[82,81],fa:165}], o:[mat, band('H','Ta')]},
    M5: {b:'stand', k:[{p:[84,87],t:92,A:[114,121],B:[50,118],H:[116,72],I:[84,88],fb:170}, {p:[95,91],t:92,A:[114,121],B:[50,118],H:[120,72],I:[94,92],fb:170}], o:[mat, {k:'chair', x:136, f:1}]},
    M6: {b:'sit', k:[{A:[112,84],Ka:[94,84],H:[113,79],I:[99,90],fa:20}, {A:[112,84],Ka:[94,84],H:[113,79],I:[99,90],fa:-28}], o:[chair], z:[48,28,112]},
    P4: {b:'sup', k:[{fa:92,fb:70}, {fa:22,fb:70}], o:[{k:'bed'}], z:[84,70,100]},
    P5: {b:'floor', k:[{A:[127,116],fa:86,fb:86}, {A:[126,116],fa:70,fb:86}], o:[mat, wall(134), {k:'arrow', x:112, y:104, d:1}], z:[60,56,96]},
    P6: {v:'foot', k:[{r:-24},{r:24}]},
    P7: {b:'sit', k:[{t:78,H:[98,95],I:[96,95]}, {t:78,A:[105,111],Ka:[106,82],fa:-62,H:[98,92],I:[96,92]}], o:[chair], z:[44,40,112], w:[.3,.2]},
    Q1: {b:'stand', k:[{p:[78,89],t:78,A:[101,121],B:[98,121],H:[102,84],I:[100,85]}, {p:[86,80],t:50,A:[101,121],B:[98,121],H:[112,74],I:[110,75]}, {p:[98,64],t:90,A:[101,121],B:[98,121],H:[104,66],I:[96,66]}], o:[{k:'chair', x:78}]},
    Q2: {b:'stand', k:[{A:[122,107],B:[89,121],H:[122,46]}, {p:[110,54],t:84,A:[122,107],B:[98,112],H:[132,40]}, {p:[121,50],A:[122,107],B:[117,107],H:[142,36]}], o:[stairs(1), {k:'rail'}]},
    Q3: {b:'stand', k:[{p:[78,66],A:[98,121],B:[95,121],H:[80,68],I:[78,68]}, {p:[78,86],A:[102,121],B:[99,121],H:[80,88],I:[78,88]}], o:[wall(70)], w:[.2,1.2]},
    Q4: {b:'sit', k:[{}, {A:[137,90],fa:55}], o:[chair]},
    Q5: {b:'sit', k:[{}, {A:[136,93],fa:55}], o:[chair, ring('A','B',5)]},
    Q6: {b:'stand', k:[{p:[96,64],H:[127,57],I:[127,58]}, {p:[78,92],t:62,A:[97,121],B:[92,121],H:[127,58],I:[127,59]}], o:[table(127, 59)]},
    Q7: {b:'stand', k:[{p:[70,50],A:[74,107],B:[67,107],H:[88,46]}, {p:[78,60],t:84,A:[74,107],B:[100,121],H:[102,50]}], o:[{k:'step', x:46, w:38}, {k:'rail', d:-1}]},
    Q8: {b:'stand', k:[{p:[78,89],t:78,A:[118,121],B:[96,121],H:[102,84],I:[100,85]}, {p:[86,80],t:50,A:[118,121],B:[96,121],H:[112,74],I:[110,75]}, {p:[99,66],t:90,A:[118,121],B:[96,121],H:[104,68],I:[97,68]}], o:[{k:'chair', x:78}]},
    F1: {b:'sit', k:[{A:[125,113],fa:20}, {A:[86,115],fa:-35}], o:[chair, {k:'anchor', x:190, y:115}, band('A',[190,115])]},
    F2: {b:'pro', k:[{Ka:[129,115]}, {A:[127,87],Ka:[129,115],fa:80}], o:[mat, {k:'anchor', x:192, y:112}, band('A',[192,112])]},
    F3: {b:'hook', k:[{A:[147,119],B:[151,119],fa:55,fb:55}, {p:[98,101],t:201,A:[147,119],B:[151,119],fa:55,fb:55}], o:[mat], w:[.2,.8]},
    F4: {b:'hook', c:1, k:[{p:[97,99],t:204,A:[126,119],B:[129,119],fa:55,fb:55}, {p:[99,106],t:193,A:[153,119],B:[155,119],fa:70,fb:70}, {A:[153,119],B:[155,119],fa:70,fb:70}, {A:[126,119],B:[129,119],fa:55,fb:55}], o:[{k:'cloth', j:'A'}]},
    F5: {b:'stand', k:[{H:[100,70],I:[98,70]}, {p:[78,68],t:28,A:[95,121],B:[89,121],H:[107,90],I:[105,90]}], o:[band('H',[96,123]), table(150)]},
    G1: {b:'hook', k:[{}, {p:[97,99],t:204}], o:[mat], w:[.2,.6]},
    G2: {b:'hook', k:[{p:[97,99],t:204}, {p:[97,99],t:204,A:[127,107],fa:10}], o:[mat]},
    G3: {b:'pro', k:[{}, {A:[155,98],fa:0}], o:[mat, {k:'pillow', x:92, y:119}], w:[.2,.6]},
    G4: {b:'hook', k:[{}, {p:[97,99],t:204}], o:[mat, ring('Ka','Kb')], w:[.2,.6]},
    G5: {b:'stand', k:[{H:[127,70],I:[127,71],t:86}, {t:80,A:[64,112],H:[127,70],I:[127,71],fa:-25}], o:[table(124), ring('A','B',9)]},
    G6: {b:'quad', k:[{}, {A:[140,56],fa:60}], o:[mat, ring('Qa','Qb')]},
    G7: {b:'hook', k:[{p:[90,112],t:142,A:[122,120],B:[126,120],H:[88,104],I:[86,104]}, {p:[98,92],t:181,A:[122,120],B:[126,120],H:[98,86],I:[96,86]}], o:[{k:'sofa'}, band('A','Pu')], w:[.2,.6]},
    AB1: {b:'side', k:[{}, {A:[146,78],fa:0}], o:[mat], w:[.2,.4]},
    AB2: {b:'side', k:[{A:[128,116],Ka:[123,109],B:[130,119],Kb:[124,115]}, {A:[128,115],Ka:[117,88],B:[130,119],Kb:[124,115]}], o:[mat, ring('Ka','Kb')], w:[.2,.4]},
    AB3: {b:'front', k:[{H:[138,70]}, {A:[134,112],p:[98,64],fa:-5,H:[138,70]}], o:[table(134), ring('A','B',7)]},
    AB4: {b:'fsit', k:[{}, {Ka:[126,93],Kb:[74,93],A:[118,121],B:[82,121],H:[121,86],I:[79,86]}], o:[{k:'stool'}, ring('Ka','Kb')], w:[.2,.6]},
    AB5: {b:'fsit', k:[{Ka:[114,95],Kb:[86,95]}, {Ka:[109,95],Kb:[91,95]}], o:[{k:'stool'}, {k:'pillow', x:100, y:100, j:1}], w:[.2,.6]},
    AB6: {b:'side', k:[{p:[98,109],t:160,A:[150,115],Ka:[124,113],B:[151,119],Kb:[125,118],H:[82,119],I:[96,106]}, {p:[98,109],t:160,A:[149,114],Ka:[121,90],B:[151,119],Kb:[125,118],H:[82,119],I:[96,106]}], o:[mat, ring('Ka','Kb')], sideArm:1},
    FA1: {b:'sit', k:[{}, {A:[104,104],H:[96,88]}], o:[chair]},
    FA2: {b:'sup', k:[{B:[130,120],fb:0}, {A:[150,86],B:[130,120],fb:0}], o:[mat]},
    FA3: {b:'stand', k:[{H:[127,70],I:[127,71]}, {A:[112,92],H:[127,70],I:[127,71]}], o:[table(130)]},
    FA4: {b:'sup', k:[{}, {A:[124,95],fa:30}], o:[mat, ring('A','B',0)]},
    FA5: {b:'floor', k:[{B:[127,118]}, {A:[126,99]}], o:[mat], w:[.2,.5]},
    FA6: {b:'stand', k:[{p:[96,64],H:[122,46]}, {p:[97,64],A:[137,93],H:[122,46]}], o:[stairs(2), {k:'rail'}]},
    T1: {b:'sup', k:[{p:[105,114],A:[134,85],B:[134,87],H:[70,77],I:[68,77],fa:60,fb:60}, {p:[105,114],A:[161,112],B:[134,87],H:[70,77],I:[36,104],fa:60,fb:60}], o:[mat]},
    T2: {b:'sup', k:[{A:[130,120],fa:0,H:[92,118],I:[90,118]}, {A:[130,120],fa:0,t:170,n:-14,H:[92,118],I:[90,118]}], o:[mat], w:[.2,1]},
    T3: {b:'plank', k:[{p:[108,112],t:166}, {}], o:[mat], w:[.1,1.6]},
    T4: {b:'side', k:[{p:[99,118],t:152,A:[152,119],B:[154,120],Kb:0,H:[80,119],I:[98,112]}, {p:[99,105.6],t:166,A:[155,118.5],B:[156,120],Kb:0,H:[82,119],I:[98,103]}], o:[mat], w:[.1,1.6], sideArm:1},
    T5: {b:'quad', k:[{}, {A:[174,84],I:[46,78],fa:-60}], o:[mat], w:[.2,.6]},
    T6: {b:'fsit', k:[{H:[103,64],I:[98,64],hr:3.4}, {H:[103,72],I:[98,72],hr:6}], o:[{k:'stool'}, {k:'anchor', x:12, y:62}, band('I',[12,62])], w:[.2,.8]},
    T7: {b:'plank', k:[{}, {A:[163,97],fa:-60}], o:[mat], w:[.2,.5]},
    T8: {b:'plank', k:[{p:[108,111],t:166,H:[46,119],I:[48,119]}, {H:[44,119],I:[46,119]}], o:[mat], w:[.1,1.6]},
    T9: {b:'fsit', k:[{H:[73,62],I:[55,60],t:93}, {H:[145,60],I:[127,62],t:87}], o:[{k:'stool'}, {k:'anchor', x:12, y:62}, band('I',[12,62])]},
    T10:{b:'pro', k:[{H:[98,110],I:[100,111],ea:-1,eb:-1}, {t:162,H:[100,104],I:[102,105],n:-10,ea:-1,eb:-1}], o:[mat], w:[.2,.8]},
    U1: {b:'stand', k:[{p:[96,66],t:80,A:[88,121],B:[84,121],H:[138,38],I:[138,40]}, {p:[102,66],t:70,A:[88,121],B:[84,121],H:[138,42],I:[138,44]}], o:[wall(140)]},
    U2: {b:'stand', k:[{H:[122,46],I:[122,48]}, {H:[98,54],I:[96,55],t:93}], o:[{k:'anchor', x:190, y:50}, band('H',[190,50])]},
    U3: {b:'front', k:[{}, {H:[146,34],I:[54,34]}], o:[{k:'bottle', j:'H'}, {k:'bottle', j:'I'}]},
    U4: {b:'sit', k:[{H:[106,26],I:[104,25],t:88}, {H:[99,58],I:[97,58],t:94}], o:[chair, {k:'anchor', x:140, y:-8}, band('H',[140,-8])]},
    U5: {b:'front', k:[{H:[106,48],I:[94,48],hr:4.5}, {H:[146,36],I:[54,36],hr:3.4}], o:[band('H','I')]},
    U6: {b:'sit', k:[{H:[91,89],I:[89,89]}, {H:[96,60],I:[94,60]}], o:[chair, band('H',[106,124])]},
    U7: {b:'stand', k:[{Ea:[91,47],Eb:[89,47],H:[109,42],I:[107,42]}, {Ea:[91,47],Eb:[89,47],H:[98,65],I:[96,65]}], o:[{k:'anchor', x:122, y:-8}, band('H',[122,-8])]},
    U8: {b:'sit', k:[{H:[93,62],I:[91,63]}, {H:[117,54],I:[115,56]}], o:[chair, {k:'anchor', x:12, y:58}, band('H',[12,58])]},
    U9: {b:'front', k:[{Ea:[111,49],Eb:[89,49],H:[104,56],I:[96,56],hr:4.5}, {Ea:[111,49],Eb:[89,49],H:[128,52],I:[72,52]}], o:[band('H','I')]},
    H1: {v:'top', k:[{th:62},{th:14}]},
    H2: {v:'side', k:[{m:0},{m:-88}], w:[.2,.8]},
    H3: {v:'top', c:1, k:[{th:62,tip:0,q:[1,1,1,1]},{tip:1,q:[.62,1,1,1],i:0},{tip:1,q:[1,.6,1,1],i:1},{tip:1,q:[1,1,.62,1],i:2},{tip:1,q:[1,1,1,.7],i:3}]},
    H4: {v:'side', k:[{th:-8},{th:-52}]},
    H5: {v:'top', k:[{s:2,th:55},{s:13,th:55}]},
    H6: {v:'side', k:[{m:-38,i:-40,d:-25,ball:11},{m:-52,i:-62,d:-38,ball:8.5}], w:[.2,.6]},
    H7: {v:'side', k:[{w:-38,m:-70,i:-92,d:-50,bot:1},{w:28,m:-70,i:-92,d:-50,bot:1}], o:'table', w:[.2,.5]},
    H8: {v:'side', k:[{w:-32,m:70,i:92,d:50,bot:1},{w:34,m:70,i:92,d:50,bot:1}], o:'table', w:[.2,.5]},
    H9: {v:'fist', k:[{r:-75},{r:75}]},
    H10:{v:'towel', k:[{r:-28},{r:28}]},
    H11:{b:'stand', k:[{H:[104,82],t:74,p:[90,68]},{H:[97,66]}], o:[{k:'bag', j:'H'}], w:[.1,1.6]},
    H12:{v:'side', c:1, k:[{m:0,i:0,d:0},{m:0,i:-95,d:-62},{m:-78,i:-95,d:-55}], w:[.4,.4,.4]},
    H13:{v:'side', k:[{w:-34,m:-12,i:-12,d:-8,bnd:1},{w:24,m:-12,i:-12,d:-8,bnd:1}], o:'table', w:[.2,.5]},
    H14:{v:'side', k:[{w:-22,m:-70,i:-92,d:-50,bot:2},{w:22,m:-70,i:-92,d:-50,bot:2}], o:'table', w:[.2,.4]},
    E1: {b:'front', k:[{A:[103,121],B:[97,121],H:[126,56],I:[92,34],t:91}, {A:[103,121],B:[97,121],H:[126,56],I:[96,33],t:89}], o:[{k:'sink'}]},
    E9: {b:'stand', k:[{A:[104,121],B:[91,121],p:[97,64],H:[126,62],I:[78,60]}, {A:[99,121],B:[82,108],p:[97,64],H:[126,62],I:[76,58]}], o:[table(134)], w:[1,1]},
    E2: {b:'stand', k:[{p:[86,65],t:96,H:[122,64],I:[78,64]}, {p:[99,65],t:84,H:[126,64],I:[86,66]}], o:[table(134)]},
    E3: {b:'stand', c:1, k:[{p:[78,64],A:[72,121],B:[84,121],H:[100,52],I:[66,58]},{p:[84,64],A:[86,112],B:[84,121],H:[102,52],I:[70,58]},{p:[91,64],A:[97,121],B:[84,121],H:[104,52],I:[74,58]},{p:[97,64],A:[97,121],B:[99,112],H:[110,52],I:[82,58]},{p:[104,64],A:[97,121],B:[110,121],H:[116,52],I:[88,58]}]},
    E4: {b:'front', k:[{p:[98,58],A:[102,115],B:[96,115],t:92,H:[122,56],I:[78,58]}, {p:[102,58],A:[102,115],B:[96,115],t:88,H:[124,56],I:[80,54]}], o:[{k:'cushion'}, table(136)]},
    E5: {b:'stand', c:1, k:[{A:[120,121],B:[92,121],H:[126,68]},{A:[100,119],B:[92,121],H:[126,68]},{A:[66,120],B:[92,121],H:[126,68]},{A:[100,119],B:[92,121],H:[126,68]}], o:[table(134)], w:[.3,.1,.3,.1]},
    E6: {b:'front', k:[{A:[103,121],B:[97,121],f:-5},{A:[103,121],B:[97,121],f:5}], o:[table(136)], w:[.3,.3]},
    E7: {b:'front', k:[{A:[103,121],B:[97,121]},{A:[103,121],B:[97,121],p:[98,64],t:76,H:[146,50]}], o:[table(128,70)]},
    E8: {b:'front', k:[{A:[103,121],B:[97,121],H:[122,58]},{A:[103,121],B:[97,121],p:[101,64],H:[123,58]}], o:[table(136), {k:'chess'}]},
    W1: {b:'stand', c:1, k:'walk', o:[{k:'path'}]},
    W2: {b:'stand', c:1, k:'fast', o:[{k:'path'}, {k:'speed'}]},
    W3: {b:'stand', c:1, k:'bike', o:[{k:'bike'}]},
    W4: {b:'stand', c:1, k:[{p:[90,63],A:[108,107],B:[84,121],H:[116,44]},{p:[104,54],t:84,A:[108,107],B:[112,98],H:[124,38]},{p:[111,50],A:[108,107],B:[132,93],H:[132,33]}], o:[stairs(3), {k:'rail'}]},
    W5: {b:'stand', c:1, k:'walk', o:[{k:'path'}, {k:'house'}]}
  };
  const gait = (d, up, y = 64, t = 87) => [
    {p:[95,y], t, A:[95+d,121], B:[95-d,117], H:[95-d*.75,58], I:[95+d*.75,56], fa:15, fb:-35, ea:-1},
    {p:[95,y-2], t, A:[96,121], B:[88,121-up], H:[95,64], I:[97,64], fb:-30},
    {p:[95,y], t, A:[95-d,117], B:[95+d,121], H:[95+d*.75,56], I:[95-d*.75,58], fa:-35, fb:15},
    {p:[95,y-2], t, A:[88,121-up], B:[96,121], H:[97,64], I:[95,64], fa:-30}
  ];
  F.W1.k = gait(17, 11); F.W5.k = F.W1.k; F.W2.k = gait(23, 17, 66, 80);
  F.W3.k = [0, 1, 2, 3].map(i => {
    const a = i * Math.PI / 2, c = [97, 103], r = 10;
    return {p:[80,66], t:62, A:[c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r], B:[c[0] - Math.cos(a) * r, c[1] - Math.sin(a) * r], H:[127,58], I:[127,59]};
  });

  const NUM = {n:0, ka:1, kb:1, ea:-1, eb:-1, fa:0, fb:0, hw:0, sw:0, hr:3.4, f:0};
  const HAND = {w:0, m:0, i:0, d:0, th:null, s:4, tip:0, r:0, ball:0};
  const frame = (f, n) => f.v ? {...HAND, ...f.k[0], ...f.k[n]} : {...NUM, ...B[f.b], ...f.k[n]};
  const lerp = (a, b, t) => Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => v + (b[i] - v) * t)
    : typeof a === 'number' && typeof b === 'number' ? a + (b - a) * t : t < .5 ? a : b;
  const mix = (a, b, t) => { const o = {}; for (const k in {...a, ...b}) o[k] = lerp(a[k] ?? b[k], b[k] ?? a[k], t); return o; };

  function joints(q) {
    const P = q.p, N = add(P, dir(q.t, LT)), J = {P, N};
    const ha = [P[0] + q.hw, P[1]], hb = [P[0] - q.hw, P[1]], sa = [N[0] + q.sw, N[1] + (q.fr ? 3 : 1)], sb = [N[0] - q.sw, N[1] + (q.fr ? 3 : 1)];
    const lim = (o, t, l1, l2, s, ex) => ex ? [ex, t] : ik(o, t, l1, l2, s);
    [J.Ka, J.A] = lim(ha, q.A, LQ, LS, q.ka, q.Ka); [J.Kb, J.B] = lim(hb, q.B, LQ, LS, q.kb, q.Kb);
    [J.Ea, J.H] = lim(sa, q.H, LU, LF, q.ea, q.Ea); [J.Eb, J.I] = lim(sb, q.I, LU, LF, q.eb, q.Eb);
    J.ha = ha; J.hb = hb; J.sa = sa; J.sb = sb;
    J.Ta = add(J.A, dir(q.fa, q.fr ? 8 : 11)); J.Tb = add(J.B, dir(q.fb, q.fr ? 8 : 11));
    J.Qa = [(ha[0] + J.Ka[0]) / 2, (ha[1] + J.Ka[1]) / 2]; J.Qb = [(hb[0] + J.Kb[0]) / 2, (hb[1] + J.Kb[1]) / 2];
    J.Pu = [P[0], P[1] - 6];
    J.C = add(N, dir(q.t + q.n, q.fr ? 14 : 13));
    return J;
  }
  const r1 = v => Math.round(v * 10) / 10;
  const pl = (c, ...p) => `<polyline class="${c}" points="${p.map(a => r1(a[0]) + ',' + r1(a[1])).join(' ')}"/>`;
  const ln = (c, x1, y1, x2, y2) => `<line class="${c}" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"/>`;
  const ci = (c, x, y, r) => `<circle class="${c}" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"/>`;
  const re = (c, x, y, w, h, r = 0) => `<rect class="${c}" x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}"/>`;

  function prop(o, J, front) {
    const g = 'fp', at = k => Array.isArray(k) ? k : J[k];
    switch (o.k) {
      case 'chair': return front ? '' : o.f ? re(g, o.x - 14, 90, 28, 4, 1) + ln('fl', o.x - 12, 92, o.x - 12, 124) + ln('fl', o.x + 12, 60, o.x + 12, 124)
        : re(g, o.x - 16, 95, 32, 4, 1) + ln('fl', o.x + 13, 97, o.x + 13, 124) + ln('fl', o.x - 15, 58, o.x - 15, 124);
      case 'stool': return front ? '' : re(g, 78, 95, 44, 4, 1) + ln('fl', 81, 97, 81, 124) + ln('fl', 119, 97, 119, 124);
      case 'mat': return front ? '' : re('fm', 22, 122, 160, 3, 1.5);
      case 'bed': return front ? '' : re('fm', 20, 124, 162, 4, 2);
      case 'wall': return front ? '' : re(g, o.x + (o.x < 90 ? -10 : 0), -8, 8, 132);
      case 'table': return front ? '' : re(g, o.x - 6, o.y, 58, 4, 1) + ln('fl', o.x + 44, o.y + 2, o.x + 44, 124) + ln('fl', o.x + 2, o.y + 2, o.x + 2, 124);
      case 'sink': return front ? '' : `<path class="fp" d="M118 62h46v5c0 9-8 15-18 15h-10c-10 0-18-6-18-15z"/>` + ln('fl', 141, 82, 141, 124) + `<path class="fl" fill="none" d="M150 62V50h-9v5"/>`;
      case 'stairs': { if (front) return ''; let s = ''; for (let i = 0; i < o.n; i++) s += re(g, 104 + i * 24, 110 - i * 14, 96, 14 + i * 14); return s; }
      case 'step': return front ? '' : re(g, o.x - 20, 110, o.w + 22, 14);
      case 'rail': return front ? '' : o.d ? ln('fl', 40, 38, 130, 62) + ln('fl', 126, 61, 126, 124) : ln('fl', 98, 56, 178, 14) + ln('fl', 102, 54, 102, 121);
      case 'sofa': return front ? '' : `<path class="fp" d="M8 124V72q0-6 6-6h6q6 0 6 6v24h38q5 0 5 5v23z"/>`;
      case 'pillow': return front === !!o.j ? re(o.j ? 'fc' : 'fp', o.x - (o.j ? 9 : 11), o.y - (o.j ? 12 : 4), o.j ? 18 : 22, o.j ? 18 : 7, 5) : '';
      case 'cushion': return front ? '' : re(g, 82, 118, 34, 7, 3.5);
      case 'anchor': return front ? '' : ci('fa', o.x, o.y, 3);
      case 'cloth': return front ? re('fm', J.A[0] - 4, 121, 14, 3, 1) : '';
      case 'towel': return front ? pl('ft', at(o.a), at(o.b)) : '';
      case 'band': return front ? pl('fb', ...o.j.map(at)) : '';
      case 'ring': { if (!front) return ''; let a = at(o.a), b = at(o.b); const up = o.o;
        if (up) { a = [a[0], a[1] - up]; b = [b[0], b[1] - up]; }
        const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), an = Math.atan2(dy, dx) / rad;
        return `<rect class="fr" x="${r1(-d / 2 - 5.5)}" y="-4" width="${r1(d + 11)}" height="8" rx="4" transform="translate(${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2)}) rotate(${r1(an)})"/>`; }
      case 'bottle': return front ? re('fc', at(o.j)[0] - 8, at(o.j)[1] - 2.5, 16, 6, 3) : '';
      case 'bag': { if (!front) return ''; const [x, y] = J.H; return `<path class="fl" fill="none" d="M${r1(x - 6)} ${r1(y + 12)}q6 -22 12 0"/>` + re('fc', x - 10, y + 11, 20, 22, 2); }
      case 'arrow': return front ? `<path class="fw" d="M${o.x - 8} ${o.y}h13m-5 -5l5 5l-5 5"/>` : '';
      case 'path': return front ? '' : `<path class="fd" d="M20 125H180"/>`;
      case 'speed': return front ? '' : `<path class="fd" d="M34 44h22M26 62h26M36 80h20"/>`;
      case 'house': return front ? '' : `<path class="fp" d="M150 124V84l16-13l16 13v40z"/>`;
      case 'chess': { if (front) return ''; let s = re('fk', 22, -6, 52, 52, 3); for (let i = 0; i < 16; i++) if ((i + (i >> 2)) % 2) s += re('fq', 24 + (i % 4) * 12, -4 + (i >> 2) * 12, 12, 12); return s + pl('fw', [30, 38], [30, 14], [42, 14]) + ci('fa', 42, 14, 3); }
      case 'bike': return front ? '' : ci('fo', 62, 104, 20) + ci('fo', 140, 104, 20) + pl('fl', [62, 104], [97, 103], [122, 70], [80, 78], [62, 104]) + pl('fl', [97, 103], [79, 70]) + pl('fl', [140, 104], [121, 64], [129, 60]) + ln('fl', 73, 69, 87, 69);
    }
    return '';
  }
  function body(f, q) {
    const J = joints(q), c = J.C, os = f.o || [];
    const foot = (a, t) => pl('b', a, t);
    let s = q.k === 'x' ? '' : os.map(o => prop(o, J, false)).join('');
    s += `<g class="${q.fr ? 'near' : 'far'}">${pl('b', J.hb, J.Kb, J.B)}${foot(J.B, J.Tb)}${pl('b a', J.sb, J.Eb, J.I)}${ci('h', J.I[0], J.I[1], q.hr)}</g>`;
    s += `<g class="near">${q.fr ? pl('b', J.sb, J.sa) + pl('b', J.hb, J.ha) : ''}${pl('b tr', J.P, J.N)}${pl('b', J.ha, J.Ka, J.A)}${foot(J.A, J.Ta)}${ci('hd', c[0], c[1], 8.5)}`;
    if (q.f) s += ci('nose', c[0] + q.f, c[1] + 1, 1.8);
    s += `${pl('b a', J.sa, J.Ea, J.H)}${ci('h', J.H[0], J.H[1], q.hr)}</g>`;
    return s + os.map(o => prop(o, J, true)).join('');
  }
  const VIEW = {
    foot: q => { const ft = (x, r, c) => `<g class="${c}" transform="rotate(${r1(r)} ${x} 106)"><path class="fs" d="M${x - 13} 104c-2-22-8-42-5-58c2-11 11-14 20-13c10 1 14 9 13 21c-1 18-3 34-4 50c-2 15-22 15-24 0z"/></g>`; return re('fm', 30, 120, 140, 4, 2) + ft(66, 0, 'far') + ft(126, q.r, 'near'); },
    side: (q, o) => {
      let s = '', W = [96, 70]; const f = q.m, seg = (p, a, l) => add(p, dir(a, l));
      const tab = o === 'table'; if (tab) s += re('fp', 8, 81, 84, 5, 1) + ln('fl', 20, 84, 20, 128);
      const m = seg(W, q.w, 30), a1 = q.w + f, a2 = a1 + q.i, a3 = a2 + q.d, x = seg(m, a1, 15), y = seg(x, a2, 11), z = seg(y, a3, 9);
      const up = f > 0 ? 1 : -1, tb = seg(W, q.w, 8), th = q.th ?? (q.ball ? -38 : q.bot ? (q.bot === 2 ? 40 : -50 * -up) : -14);
      const t1 = seg(tb, q.w + th, 15), t2 = seg(t1, q.w + th * .7, 13);
      if (q.bnd) { const d = seg(W, q.w, 20); s += pl('fb', add(d, dir(q.w + 90, 8)), add(d, dir(q.w - 90, 9)), [d[0] + 2, 128]); }
      if (q.bot === 2) { const g = seg(m, a1 - 60, 10); const e1 = seg(g, q.w + 90, 34), e2 = seg(g, q.w - 90, 20); s += pl('fz', e1, e2); }
      s += `<g class="near">${pl('w9', [14, 71], W)}${pl('w8', W, m)}${pl('w5', m, x, y, z)}`;
      if (q.ball) { const g = add(m, dir(q.w - 78, 15)); s += '</g>' + ci('fc', g[0] - 2, g[1] - 1, q.ball) + '<g class="near">'; }
      if (q.bot === 1) { const g = add(m, dir(q.w + up * 62, 11)); s += '</g>' + ci('fc', g[0], g[1], 8) + '<g class="near">'; }
      s += `${pl('w5 thumb', tb, t1, t2)}</g>`; return s;
    },
    top: q => {
      const X = [80, 92, 104, 116], Y = [58, 55, 57, 63], LN = [33, 38, 35, 26], an = [1.5, .5, -.5, -1.5], qk = q.q || [1, 1, 1, 1];
      let s = `<g class="near">` + pl('w12', [99, 130], [99, 104]) + `<path class="fs" d="M74 62q24-14 48 2l-3 36q-20 12-40 0z"/>`; const tips = [];
      for (let i = 0; i < 4; i++) { const p = [X[i], Y[i]], t = add(p, dir(90 + an[i] * q.s, LN[i] * qk[i])); tips.push(t); s += pl('w5', p, t); }
      const b = [79, 92], a = 180 - (q.th ?? 62); let j = add(b, dir(180 - (q.th ?? 62), 18)), t = add(j, dir(a - 12, 15));
      if (q.tip) { const g = tips[Math.round(q.i || 0)]; const mx = [g[0] - 2, g[1] + 3]; t = [t[0] + (mx[0] - t[0]) * q.tip, t[1] + (mx[1] - t[1]) * q.tip]; j = [(b[0] + t[0]) / 2 - 6, (b[1] + t[1]) / 2 + 2]; }
      return s + pl('w5 thumb', b, j, t) + '</g>';
    },
    fist: q => re('fp', 30, 112, 140, 5, 1) + `<g transform="rotate(${r1(q.r)} 100 84)">` + pl('fz', [100, 100], [100, 26]) + re('fc', 84, 14, 32, 14, 3) + `<g class="near"><rect class="fs" x="82" y="68" width="36" height="32" rx="13"/><path class="kn" d="M92 72v22M100 71v24M108 72v22"/></g></g>`,
    towel: q => { let s = re('ftw', 62, 62, 76, 20, 9); for (let i = 0; i < 6; i++) s += ln('kn', 74 + i * 11 - q.r * .22, 62, 74 + i * 11 + q.r * .22, 82);
      const h = (x, r) => `<g class="near" transform="rotate(${r1(r)} ${x} 72)"><rect class="fs" x="${x - 14}" y="55" width="28" height="34" rx="12"/><path class="kn" d="M${x - 9} 64h18M${x - 9} 72h18M${x - 9} 80h18"/></g>`;
      return s + `<g class="near">${pl('w9', [36, 118], [58, 80])}${pl('w9', [164, 118], [142, 80])}</g>` + h(60, q.r) + h(140, -q.r); }
  };
  const inner = (f, q) => f.v ? VIEW[f.v](q, f.o) : body(f, q);
  const LOW = ['sup', 'pro', 'hook', 'side', 'plank', 'quad', 'floor'];
  const box = f => f.z ? `${f.z[0]} ${f.z[1]} ${f.z[2]} ${f.z[2] * .74}` : f.v ? '14 2 172 127' : LOW.includes(f.b) ? '0 6 200 148' : '0 -12 200 148';
  
  const ground = f => f.v ? '' : '<rect class="gr" x="-10" y="124.5" width="220" height="60"/>';
  // svg statico: posa finale con l'inizio in trasparenza
  function still(c) { const f = F[c]; const last = f.c ? 1 : f.k.length - 1;
    return `<svg class="fig" viewBox="${box(f)}" aria-hidden="true">${ground(f)}${inner(f, frame(f, last))}</svg>`; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // animazione: riempie el e si ferma da sola quando el esce dal documento
  function play(el, c) {
    const f = F[c], n = f.k.length; el.innerHTML = still(c); const svg = el.firstChild;
    if (reduce.matches) { const last = f.c ? 1 : n - 1; svg.innerHTML = ground(f) + `<g opacity=".28">${inner(f, frame(f, 0))}</g>` + inner(f, frame(f, last)); return; }
    const fr = f.k.map((_, i) => frame(f, i)), quick = f.c && !f.w, D = quick ? (c === 'H3' ? 620 : c === 'W2' ? 210 : c[0] === 'W' && c !== 'W4' ? 300 : 620) : 950;
    const seq = f.c ? fr.map((_, i) => i) : [...fr.keys(), ...[...fr.keys()].slice(1, -1).reverse()];
    const waits = seq.map((i, k) => quick ? 0 : 1000 * (f.w ? f.w[i] ?? .2 : (i === 0 || i === n - 1) ? .25 : 0));
    const total = waits.reduce((a, b) => a + b, 0) + D * seq.length, t0 = performance.now();
    (function tick(now) {
      if (!el.isConnected || el.firstChild !== svg) return;
      let t = Math.max(0, now - t0) % total, k = 0;
      while (t > waits[k] + D) { t -= waits[k] + D; k++; }
      const u = Math.max(0, (t - waits[k]) / D), e = quick ? u : u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
      svg.innerHTML = ground(f) + inner(f, mix(fr[seq[k]], fr[seq[(k + 1) % seq.length]], e));
      requestAnimationFrame(tick);
    })(t0);
  }
  return {F, still, play, at: (c, i) => { const f = F[c]; return `<svg class="fig" viewBox="${box(f)}">${ground(f)}${inner(f, frame(f, i))}</svg>`; }};
})();
