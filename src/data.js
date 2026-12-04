// Lộ trình học tiếng Anh: 3 chặng theo khung CEFR (A1 → A2), 12 chủ đề.
// Mỗi chủ đề: 10 từ vựng + 6 câu mẫu + 1 mẹo ngữ pháp.
// Mỗi chủ đề có 4 bài: Từ vựng 1, Từ vựng 2, Mẫu câu, Kiểm tra cuối chủ đề.
window.COURSE = {
  language: "English",
  stages: [
    { id: "s1", title: "Chặng 1 · Khởi đầu (A1)", desc: "Chào hỏi, giới thiệu bản thân, gia đình, con số, đồ ăn.", units: ["u1", "u2", "u3", "u4"] },
    { id: "s2", title: "Chặng 2 · Đời sống hằng ngày (A1+)", desc: "Thói quen, nhà cửa, mua sắm, thời tiết — thì hiện tại đơn & tiếp diễn.", units: ["u5", "u6", "u7", "u8"] },
    { id: "s3", title: "Chặng 3 · Giao tiếp tự tin (A2)", desc: "Du lịch, kể chuyện quá khứ, công việc, kế hoạch tương lai.", units: ["u9", "u10", "u11", "u12"] }
  ],
  units: {
    u1: {
      title: "Greetings", vi: "Chào hỏi", icon: "👋", color: "#58cc02",
      tip: "<b>To be</b>: I <b>am</b> · You/We/They <b>are</b> · He/She/It <b>is</b>.<br>Viết tắt: I'm, you're, he's, she's. Câu hỏi: đảo <i>be</i> lên đầu → <i>Are you OK?</i>",
      words: [
        ["hello", "xin chào", "👋"], ["goodbye", "tạm biệt", "🙋"], ["thank you", "cảm ơn", "🙏"], ["please", "làm ơn", "🥺"], ["sorry", "xin lỗi", "😔"],
        ["name", "tên", "🏷️"], ["friend", "bạn bè", "🤝"], ["morning", "buổi sáng", "🌅"], ["night", "buổi tối", "🌙"], ["nice", "tốt, dễ chịu", "😊"]
      ],
      sentences: [
        ["Hello, my name is Trung.", "Xin chào, tên tôi là Trung."],
        ["Nice to meet you.", "Rất vui được gặp bạn."],
        ["How are you?", "Bạn khỏe không?"],
        ["I am fine, thank you.", "Tôi khỏe, cảm ơn."],
        ["Good morning, teacher.", "Chào buổi sáng, thầy giáo."],
        ["She is my friend.", "Cô ấy là bạn của tôi."]
      ]
    },
    u2: {
      title: "Family & People", vi: "Gia đình & con người", icon: "👨‍👩‍👧", color: "#1cb0f6",
      tip: "<b>Tính từ sở hữu</b>: my (của tôi), your (của bạn), his (của anh ấy), her (của cô ấy), our, their.<br><b>Have / has</b>: I have, she <b>has</b> a brother.",
      words: [
        ["mother", "mẹ", "👩"], ["father", "bố", "👨"], ["brother", "anh/em trai", "👦"], ["sister", "chị/em gái", "👧"], ["baby", "em bé", "👶"],
        ["family", "gia đình", "👨‍👩‍👧"], ["man", "người đàn ông", "🧔"], ["woman", "người phụ nữ", "👱‍♀️"], ["child", "đứa trẻ", "🧒"], ["old", "già, cũ", "👴"]
      ],
      sentences: [
        ["This is my mother.", "Đây là mẹ của tôi."],
        ["I have one brother.", "Tôi có một anh trai."],
        ["Her father is a doctor.", "Bố cô ấy là bác sĩ."],
        ["We are a big family.", "Chúng tôi là một gia đình lớn."],
        ["My sister has a baby.", "Chị gái tôi có một em bé."],
        ["Is he your brother?", "Anh ấy có phải anh trai bạn không?"]
      ]
    },
    u3: {
      title: "Numbers & Time", vi: "Số đếm & thời gian", icon: "🔢", color: "#ff9600",
      tip: "Hỏi giờ: <b>What time is it?</b> → It's seven o'clock / It's half past seven.<br>Giới từ thời gian: <b>at</b> 7 o'clock, <b>on</b> Monday, <b>in</b> the morning.",
      words: [
        ["one", "một", "1️⃣"], ["two", "hai", "2️⃣"], ["three", "ba", "3️⃣"], ["ten", "mười", "🔟"], ["hundred", "một trăm", "💯"],
        ["time", "thời gian", "⏰"], ["day", "ngày", "📅"], ["week", "tuần", "🗓️"], ["today", "hôm nay", "📍"], ["tomorrow", "ngày mai", "➡️"]
      ],
      sentences: [
        ["What time is it?", "Mấy giờ rồi?"],
        ["It is seven o'clock.", "Bây giờ là bảy giờ."],
        ["I have two sisters.", "Tôi có hai chị em gái."],
        ["See you tomorrow.", "Hẹn gặp bạn ngày mai."],
        ["There are seven days in a week.", "Một tuần có bảy ngày."],
        ["I work on Monday.", "Tôi làm việc vào thứ Hai."]
      ]
    },
    u4: {
      title: "Food & Drink", vi: "Đồ ăn & thức uống", icon: "🍜", color: "#ff4b4b",
      tip: "<b>I'd like</b> ... = Tôi muốn ... (lịch sự khi gọi món).<br>Danh từ đếm được dùng <b>a/an</b>: an apple, a banana. Không đếm được: some water, some rice.",
      words: [
        ["water", "nước", "💧"], ["rice", "cơm, gạo", "🍚"], ["bread", "bánh mì", "🍞"], ["coffee", "cà phê", "☕"], ["tea", "trà", "🍵"],
        ["apple", "quả táo", "🍎"], ["egg", "quả trứng", "🥚"], ["chicken", "thịt gà", "🍗"], ["hungry", "đói", "😋"], ["delicious", "ngon", "🤤"]
      ],
      sentences: [
        ["I would like a coffee, please.", "Làm ơn cho tôi một cốc cà phê."],
        ["I am hungry.", "Tôi đói."],
        ["This chicken is delicious.", "Món gà này ngon."],
        ["Do you want some water?", "Bạn có muốn uống chút nước không?"],
        ["She eats an apple every day.", "Cô ấy ăn một quả táo mỗi ngày."],
        ["We drink tea in the morning.", "Chúng tôi uống trà vào buổi sáng."]
      ]
    },
    u5: {
      title: "Daily Routine", vi: "Thói quen hằng ngày", icon: "⏰", color: "#ce82ff",
      tip: "<b>Hiện tại đơn</b> cho thói quen: I <b>work</b> / She <b>works</b> (thêm -s với he/she/it).<br>Phủ định: I <b>don't</b> / She <b>doesn't</b> + động từ nguyên mẫu.",
      words: [
        ["wake up", "thức dậy", "🛏️"], ["eat", "ăn", "🍽️"], ["drink", "uống", "🥤"], ["work", "làm việc", "💼"], ["study", "học", "📚"],
        ["sleep", "ngủ", "😴"], ["go", "đi", "🚶"], ["usually", "thường thường", "🔁"], ["always", "luôn luôn", "♾️"], ["never", "không bao giờ", "🚫"]
      ],
      sentences: [
        ["I wake up at six o'clock.", "Tôi thức dậy lúc sáu giờ."],
        ["She goes to work by bus.", "Cô ấy đi làm bằng xe buýt."],
        ["He never drinks coffee.", "Anh ấy không bao giờ uống cà phê."],
        ["We usually study at night.", "Chúng tôi thường học vào buổi tối."],
        ["They don't work on Sunday.", "Họ không làm việc vào Chủ nhật."],
        ["I always eat breakfast.", "Tôi luôn ăn sáng."]
      ]
    },
    u6: {
      title: "Home", vi: "Nhà cửa", icon: "🏠", color: "#58cc02",
      tip: "<b>There is</b> + số ít / <b>There are</b> + số nhiều = Có ...<br>Giới từ vị trí: <b>in</b> (trong), <b>on</b> (trên), <b>under</b> (dưới), <b>next to</b> (bên cạnh).",
      words: [
        ["house", "ngôi nhà", "🏠"], ["room", "căn phòng", "🚪"], ["kitchen", "nhà bếp", "🍳"], ["bed", "cái giường", "🛏️"], ["table", "cái bàn", "🪑"],
        ["door", "cửa ra vào", "🚪"], ["window", "cửa sổ", "🪟"], ["chair", "cái ghế", "💺"], ["big", "to, lớn", "🐘"], ["small", "nhỏ", "🐭"]
      ],
      sentences: [
        ["There is a bed in my room.", "Có một cái giường trong phòng tôi."],
        ["There are two chairs in the kitchen.", "Có hai cái ghế trong nhà bếp."],
        ["The cat is under the table.", "Con mèo ở dưới cái bàn."],
        ["My house is small.", "Nhà tôi nhỏ."],
        ["Please open the window.", "Làm ơn mở cửa sổ."],
        ["The book is on the table.", "Quyển sách ở trên bàn."]
      ]
    },
    u7: {
      title: "Shopping", vi: "Mua sắm", icon: "🛍️", color: "#1cb0f6",
      tip: "Hỏi giá: <b>How much is</b> this? / <b>How much are</b> these?<br><b>this/that</b> (số ít) — <b>these/those</b> (số nhiều). <i>Can I ...?</i> = Tôi có thể ...?",
      words: [
        ["buy", "mua", "🛒"], ["sell", "bán", "🏷️"], ["money", "tiền", "💵"], ["price", "giá", "💲"], ["cheap", "rẻ", "🪙"],
        ["expensive", "đắt", "💎"], ["shirt", "áo sơ mi", "👕"], ["shoes", "đôi giày", "👟"], ["shop", "cửa hàng", "🏪"], ["pay", "trả tiền", "💳"]
      ],
      sentences: [
        ["How much is this shirt?", "Cái áo sơ mi này bao nhiêu tiền?"],
        ["These shoes are too expensive.", "Đôi giày này quá đắt."],
        ["Can I pay by card?", "Tôi có thể trả bằng thẻ không?"],
        ["I want to buy a new phone.", "Tôi muốn mua một chiếc điện thoại mới."],
        ["The shop is open today.", "Cửa hàng mở cửa hôm nay."],
        ["That is very cheap.", "Cái đó rất rẻ."]
      ]
    },
    u8: {
      title: "Weather & Now", vi: "Thời tiết & lúc này", icon: "🌦️", color: "#ff9600",
      tip: "<b>Hiện tại tiếp diễn</b> (đang làm): am/is/are + V-<b>ing</b> → It <b>is raining</b>. I <b>am reading</b>.<br>Dùng với: now, right now, at the moment.",
      words: [
        ["sun", "mặt trời", "☀️"], ["rain", "mưa", "🌧️"], ["wind", "gió", "💨"], ["hot", "nóng", "🥵"], ["cold", "lạnh", "🥶"],
        ["weather", "thời tiết", "🌦️"], ["now", "bây giờ", "⏱️"], ["read", "đọc", "📖"], ["play", "chơi", "⚽"], ["watch", "xem", "📺"]
      ],
      sentences: [
        ["It is raining now.", "Trời đang mưa."],
        ["The weather is very hot today.", "Hôm nay thời tiết rất nóng."],
        ["I am reading a book.", "Tôi đang đọc một quyển sách."],
        ["They are playing football.", "Họ đang chơi bóng đá."],
        ["What are you doing?", "Bạn đang làm gì vậy?"],
        ["She is watching TV.", "Cô ấy đang xem TV."]
      ]
    },
    u9: {
      title: "Travel", vi: "Du lịch & chỉ đường", icon: "✈️", color: "#ce82ff",
      tip: "Hỏi đường: <b>Where is</b> the station? / <b>How do I get to</b> ...?<br>Chỉ đường: <b>turn left/right</b>, <b>go straight</b>, it's <b>near</b> / <b>far from</b> ...",
      words: [
        ["airport", "sân bay", "🛫"], ["station", "nhà ga", "🚉"], ["hotel", "khách sạn", "🏨"], ["ticket", "vé", "🎫"], ["map", "bản đồ", "🗺️"],
        ["left", "bên trái", "⬅️"], ["right", "bên phải", "➡️"], ["near", "gần", "📍"], ["far", "xa", "🔭"], ["street", "con phố", "🛣️"]
      ],
      sentences: [
        ["Where is the station?", "Nhà ga ở đâu?"],
        ["Turn left at the hotel.", "Rẽ trái ở khách sạn."],
        ["The airport is far from here.", "Sân bay ở xa đây."],
        ["I need a ticket to Hanoi.", "Tôi cần một vé đi Hà Nội."],
        ["Go straight and turn right.", "Đi thẳng rồi rẽ phải."],
        ["Is there a hotel near here?", "Có khách sạn nào gần đây không?"]
      ]
    },
    u10: {
      title: "Yesterday", vi: "Kể chuyện quá khứ", icon: "📜", color: "#ff4b4b",
      tip: "<b>Quá khứ đơn</b>: động từ thêm -ed (work → work<b>ed</b>) hoặc bất quy tắc (go → <b>went</b>, eat → <b>ate</b>, see → <b>saw</b>).<br>was/were: I/he/she <b>was</b> · you/we/they <b>were</b>. Phủ định: <b>didn't</b> + V.",
      words: [
        ["yesterday", "hôm qua", "⏪"], ["last week", "tuần trước", "📆"], ["went", "đã đi", "🚶"], ["ate", "đã ăn", "🍽️"], ["saw", "đã thấy", "👀"],
        ["was", "đã là / đã ở", "🕰️"], ["visited", "đã thăm", "🏛️"], ["bought", "đã mua", "🛍️"], ["ago", "cách đây", "⌛"], ["happy", "vui vẻ", "😄"]
      ],
      sentences: [
        ["I went to the beach yesterday.", "Hôm qua tôi đã đi biển."],
        ["We visited my grandmother last week.", "Tuần trước chúng tôi đã thăm bà."],
        ["She bought a new bag.", "Cô ấy đã mua một cái túi mới."],
        ["I didn't see him.", "Tôi đã không nhìn thấy anh ấy."],
        ["The movie was very good.", "Bộ phim đã rất hay."],
        ["They ate dinner two hours ago.", "Họ đã ăn tối cách đây hai tiếng."]
      ]
    },
    u11: {
      title: "Work & Study", vi: "Công việc & học tập", icon: "💼", color: "#58cc02",
      tip: "Nói về khả năng: <b>can / can't</b> + V → I <b>can</b> speak English.<br>Nghĩa vụ: <b>have to</b> + V → I <b>have to</b> work today. Hỏi nghề: <i>What do you do?</i>",
      words: [
        ["job", "công việc", "💼"], ["office", "văn phòng", "🏢"], ["engineer", "kỹ sư", "👷"], ["teacher", "giáo viên", "👩‍🏫"], ["meeting", "cuộc họp", "📊"],
        ["email", "thư điện tử", "📧"], ["computer", "máy tính", "💻"], ["busy", "bận", "⏳"], ["learn", "học (kỹ năng)", "🧠"], ["speak", "nói", "🗣️"]
      ],
      sentences: [
        ["What do you do?", "Bạn làm nghề gì?"],
        ["I am an engineer.", "Tôi là một kỹ sư."],
        ["I can speak a little English.", "Tôi có thể nói một chút tiếng Anh."],
        ["I have to send an email.", "Tôi phải gửi một email."],
        ["She is busy with a meeting.", "Cô ấy đang bận họp."],
        ["He works in a big office.", "Anh ấy làm việc trong một văn phòng lớn."]
      ]
    },
    u12: {
      title: "Future Plans", vi: "Kế hoạch tương lai", icon: "🚀", color: "#1cb0f6",
      tip: "<b>be going to</b> + V: dự định đã có → I'm <b>going to</b> learn Korean.<br><b>will</b> + V: quyết định tức thì / dự đoán → I <b>will</b> call you. <i>Would you like to ...?</i> = mời lịch sự.",
      words: [
        ["plan", "kế hoạch", "📝"], ["future", "tương lai", "🔮"], ["next year", "năm sau", "🎆"], ["dream", "ước mơ", "💭"], ["travel", "đi du lịch", "🧳"],
        ["start", "bắt đầu", "🏁"], ["finish", "hoàn thành", "✅"], ["will", "sẽ", "🔜"], ["maybe", "có lẽ", "🤔"], ["hope", "hy vọng", "🌈"]
      ],
      sentences: [
        ["I am going to travel next year.", "Tôi định đi du lịch vào năm sau."],
        ["I will call you tomorrow.", "Tôi sẽ gọi cho bạn vào ngày mai."],
        ["What are your plans for the weekend?", "Kế hoạch cuối tuần của bạn là gì?"],
        ["Maybe it will rain tonight.", "Có lẽ tối nay trời sẽ mưa."],
        ["My dream is to work abroad.", "Ước mơ của tôi là làm việc ở nước ngoài."],
        ["I hope you finish your project.", "Tôi hy vọng bạn hoàn thành dự án."]
      ]
    }
  }
};
