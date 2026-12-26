import { world } from "./ragdoll.js";
export function flat(canvas, people, props) {
  let c = canvas.getContext("2d");
  return {
    dispose() {},
    draw(travel) {
      let w = canvas.width,
        h = canvas.height,
        k = Math.min(w * 0.65, h * 0.32);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = "#d1dbde";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#374d66";
      c.fillRect(0, h * 0.56, w, h);
      for (let s of [-1, 1]) {
        let x = s < 0 ? 0 : w * 0.71;
        c.fillStyle = "#233857";
        c.fillRect(x, h * 0.26, w * 0.29, h * 0.28);
        c.fillStyle = "#7498bb";
        c.fillRect(x + (travel % 1) * w * 0.24, h * 0.26, w * 0.044, h * 0.28);
      }
      function xy(p) {
        let r = k / (1 - p.z * 0.28);
        return [w / 2 + p.x * r, h * 0.49 + (0.95 - p.y) * r];
      }
      function circle(p, r, col) {
        c.beginPath();
        c.fillStyle = col;
        c.arc(...xy(p), (r * k) / (1 - p.z * 0.28), 0, 6.29);
        c.fill();
      }
      for (let i = 8; i >= 0; i--) {
        let a = people[i],
          pts = a.pts.map((p, j) => world(a, j)),
          skin = "#ffbd94";
        c.lineCap = "round";
        for (let js of [
          [7, 6, 5, 11, 12, 13],
          [0, 3],
          [10, 9, 8, 14, 15, 16],
        ]) {
          c.strokeStyle =
            js[0] == 7
              ? "#202a41"
              : i
                ? ["#48aba7", "#ef6747", "#f9b741"][i % 3]
                : "#fff";
          c.lineWidth = ((js[0] == 0 ? 0.3 : 0.117) * k) / (1 - a.z * 0.28);
          c.beginPath();
          js.forEach((j) => c.lineTo(...xy(pts[j])));
          c.stroke();
        }
        let p = pts[4];
        circle(p, 0.16, skin);
        circle(pts[10], 0.064, skin);
        circle(pts[16], 0.064, skin);
        let [x, y] = xy(p),
          r = (0.16 * k) / (1 - a.z * 0.28);
        c.fillStyle = "#1e2536";
        c.beginPath();
        c.arc(x, y - r * 0.2, r, Math.PI, 6.29);
        c.fill();
        for (let s of [-1, 1])
          c.fillRect(x + r * s * 0.4, y, r * 0.17, r * 0.23);
      }
      circle(props.cup.position, 0.079, "#cf591f");
      for (let d of props.drops)
        if (d.m.visible) circle(d.m.position, 0.022, "#7a3617");
    },
  };
}
