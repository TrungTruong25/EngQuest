// Chặng 4 · B1 — 4 chủ đề mới
(() => {
const C = window.COURSE;
C.stages.push({ id: "s4", title: "Chặng 4 · Tự tin bày tỏ (B1)", desc: "Sức khỏe, trải nghiệm (hiện tại hoàn thành), so sánh & ý kiến, câu điều kiện.", units: ["u13", "u14", "u15", "u16"] });
Object.assign(C.units, {
  u13: {
    title: "Health", vi: "Sức khỏe", icon: "🩺", color: "#ff4b4b",
    tip: "Hỏi thăm: <b>What's the matter?</b> → I have a <b>headache / fever</b>.<br>Khuyên: <b>should / shouldn't</b> + V → You <b>should</b> rest. You <b>shouldn't</b> stay up late.<br>Tần suất: once / twice / three times <b>a week</b>.",
    words: [
      ["headache", "đau đầu", "🤕"], ["fever", "sốt", "🤒"], ["doctor", "bác sĩ", "🧑‍⚕️"], ["medicine", "thuốc", "💊"], ["hospital", "bệnh viện", "🏥"],
      ["tired", "mệt", "😩"], ["sick", "ốm", "🤧"], ["rest", "nghỉ ngơi", "🛌"], ["healthy", "khỏe mạnh", "💪"], ["exercise", "tập thể dục", "🏃"]
    ],
    sentences: [
      ["I have a headache.", "Tôi bị đau đầu."],
      ["You should see a doctor.", "Bạn nên đi khám bác sĩ."],
      ["What is the matter with you?", "Bạn bị làm sao vậy?"],
      ["Take this medicine twice a day.", "Uống thuốc này hai lần một ngày."],
      ["You shouldn't stay up late.", "Bạn không nên thức khuya."],
      ["I exercise three times a week.", "Tôi tập thể dục ba lần một tuần."]
    ]
  },
  u14: {
    title: "Experiences", vi: "Trải nghiệm", icon: "🎒", color: "#ce82ff",
    tip: "<b>Hiện tại hoàn thành</b>: have/has + V3 → I <b>have been</b> to Hue.<br>Hỏi trải nghiệm: <b>Have you ever</b> + V3? · <b>already</b> (rồi) · <b>yet</b> (chưa, cuối câu) · <b>for</b> + khoảng thời gian / <b>since</b> + mốc.",
    words: [
      ["already", "đã … rồi", "✅"], ["yet", "chưa (cuối câu)", "⏳"], ["been", "đã ở / đã đến", "📍"], ["seen", "đã xem", "👀"], ["tried", "đã thử", "🧪"],
      ["done", "đã làm xong", "✔️"], ["abroad", "ở nước ngoài", "🌍"], ["experience", "trải nghiệm", "🎒"], ["once", "một lần", "☝️"], ["twice", "hai lần", "✌️"]
    ],
    sentences: [
      ["Have you ever been to Japan?", "Bạn đã từng đến Nhật Bản chưa?"],
      ["I have never tried sushi.", "Tôi chưa bao giờ thử sushi."],
      ["She has already finished her homework.", "Cô ấy đã làm xong bài tập rồi."],
      ["We haven't seen that film yet.", "Chúng tôi chưa xem bộ phim đó."],
      ["I have been to Da Nang twice.", "Tôi đã đến Đà Nẵng hai lần."],
      ["He has worked here for three years.", "Anh ấy đã làm việc ở đây được ba năm."]
    ]
  },
  u15: {
    title: "Opinions", vi: "So sánh & ý kiến", icon: "⚖️", color: "#1cb0f6",
    tip: "So sánh hơn: tính từ ngắn + <b>-er than</b> (cheaper than), dài: <b>more</b> + adj <b>than</b>.<br>So sánh nhất: <b>the -est</b> / <b>the most</b> + adj. Bất quy tắc: good → <b>better</b> → <b>the best</b>.<br>Nêu ý kiến: <b>I think</b> … / <b>In my opinion</b>, … / I agree / I disagree.",
    words: [
      ["better", "tốt hơn", "👍"], ["best", "tốt nhất", "🏆"], ["more", "hơn (nhiều hơn)", "➕"], ["most", "nhất (nhiều nhất)", "🥇"], ["than", "so với", "⚖️"],
      ["opinion", "ý kiến", "💬"], ["agree", "đồng ý", "👌"], ["important", "quan trọng", "❗"], ["easy", "dễ", "🍰"], ["difficult", "khó", "🧗"]
    ],
    sentences: [
      ["English is easier than Korean.", "Tiếng Anh dễ hơn tiếng Hàn."],
      ["This is the best phone in the shop.", "Đây là chiếc điện thoại tốt nhất trong cửa hàng."],
      ["I think learning English is important.", "Tôi nghĩ học tiếng Anh rất quan trọng."],
      ["In my opinion, the city is more exciting.", "Theo ý kiến của tôi, thành phố thú vị hơn."],
      ["I agree with you.", "Tôi đồng ý với bạn."],
      ["Math is more difficult than history.", "Môn toán khó hơn môn lịch sử."]
    ]
  },
  u16: {
    title: "If & Problems", vi: "Điều kiện & giải quyết vấn đề", icon: "🔧", color: "#58cc02",
    tip: "<b>Câu điều kiện loại 1</b>: If + hiện tại đơn, <b>will</b> + V → If it rains, we <b>will</b> stay home.<br><b>Loại 2</b> (giả định): If I <b>were</b> you, I <b>would</b> …<br>Nhờ lịch sự: <b>Could you</b> …, please? · <b>unless</b> = trừ khi (= if … not).",
    words: [
      ["problem", "vấn đề", "⚠️"], ["solve", "giải quyết", "🔧"], ["if", "nếu", "🔀"], ["unless", "trừ khi", "🚧"], ["would", "sẽ (giả định)", "💭"],
      ["could", "có thể (lịch sự)", "🙋"], ["help", "giúp đỡ", "🆘"], ["late", "muộn", "⏰"], ["early", "sớm", "🐓"], ["careful", "cẩn thận", "🦺"]
    ],
    sentences: [
      ["If it rains, we will stay at home.", "Nếu trời mưa, chúng tôi sẽ ở nhà."],
      ["If I were you, I would study harder.", "Nếu tôi là bạn, tôi sẽ học chăm hơn."],
      ["Could you help me, please?", "Bạn có thể giúp tôi được không?"],
      ["You will be late unless you hurry.", "Bạn sẽ bị muộn trừ khi bạn nhanh lên."],
      ["Be careful when you cross the street.", "Hãy cẩn thận khi bạn qua đường."],
      ["We can solve this problem together.", "Chúng ta có thể cùng nhau giải quyết vấn đề này."]
    ]
  }
});
})();
