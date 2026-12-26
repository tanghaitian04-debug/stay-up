export const $ = (id) => document.getElementById(id);
export function panel(title, body, button, fn, back = true) {
  $("overlay").hidden = false;
  $("title").textContent = title;
  $("stats").innerHTML = body;
  $("primary").textContent = button;
  $("primary").onclick = fn;
  $("back").hidden = !back;
}
export function result(g, best, again) {
  let win = g.t >= 30,
    n = g.fallen,
    spill = Math.round(240 * (1 - g.left));
  let title =
    n >= 4
      ? "地铁清场大师"
      : n >= 2
        ? "人形多米诺"
        : g.t > 28
          ? "就差那么一点"
          : g.dropped >= 4
            ? "行走的灾难"
            : g.splashed
              ? "咖啡喷洒器"
              : g.saves >= 3
                ? "平衡系毕业生"
                : g.t > 24
                  ? "地铁不倒翁"
                  : g.t < 4
                    ? "下盘不太稳"
                    : n
                      ? "全车焦点"
                      : "谁动了我的重心";
  let rows = [
    ["坚持时间", g.t.toFixed(2) + " 秒"],
    ...(win
      ? [
          ["咖啡剩余", 240 - spill + " 毫升"],
          ["最大倾角", (g.max * 57.296).toFixed(1) + "°"],
          ["恢复平衡", g.saves + " 次"],
        ]
      : [
          ["撞倒乘客", n + " 人"],
          ["掉落物品", g.dropped + " 件"],
          ["洒出咖啡", spill + " 毫升"],
          [
            "虚拟损失",
            "¥ " + Math.round(spill * 0.1 + g.dropped * 12 + n * 35),
          ],
        ]),
    ["历史最佳", best.time.toFixed(2) + " 秒 " + "★".repeat(best.stars)],
  ];
  panel(
    win ? "安全抵达！" : "本次事故报告",
    "<em>" +
      (win ? "★".repeat(g.stars) + "☆".repeat(3 - g.stars) : title) +
      "</em>" +
      rows.map(([k, v]) => "<div>" + k + "<b>" + v + "</b></div>").join(""),
    "再来一次",
    again,
  );
}
