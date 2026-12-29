/**
 * VocabAI Studio — Dual-Mode AI Engine
 * Supports:
 *  1. Google Gemini Interactions API v1 (gemini-4-hydrogen, gemini-3.5-flash-lite, gemini-4-argon)
 *  2. OpenAI-Compatible Chat Completions API
 *  3. Built-in Smart Local AI Engine (Curated Lexical DB + Public Dictionary API + Morphological NLP)
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'vocabai_ai_settings_v1';

  const DEFAULT_SETTINGS = {
    provider: 'smart-local', // 'smart-local' | 'gemini' | 'openai'
    apiKey: '',
    model: 'gemini-4-hydrogen',
    baseUrl: 'https://api.openai.com/v1'
  };

  // Curated High-Value Academic, IELTS, TOEIC & Technology Lexical Knowledge Base
  const LEXICAL_DB = {
    unprecedented: {
      ipa: '/ʌnˈpresɪdentɪd/', pos: 'adj', level: 'C1',
      meaning: 'chưa từng có tiền lệ, vô tiền khoáng hậu',
      example: 'Artificial intelligence is growing at an unprecedented pace.',
      mnemonic: 'Un (không) + precedent (tiền lệ): Điều mới mẻ chưa từng xảy ra trước đây.'
    },
    adaptive: {
      ipa: '/əˈdæptɪv/', pos: 'adj', level: 'B2',
      meaning: 'có khả năng thích ứng, linh hoạt thay đổi',
      example: 'Adaptive learning systems adjust difficulty to each student.',
      mnemonic: 'Adapt (thích nghi) + ive: Tự điều chỉnh mượt mà theo hoàn cảnh mới.'
    },
    personalize: {
      ipa: '/ˈpɜːrsənəlaɪz/', pos: 'verb', level: 'B2',
      meaning: 'cá nhân hóa theo nhu cầu riêng',
      example: 'Modern apps personalize study plans based on your weaknesses.',
      mnemonic: 'Personal (cá nhân) + ize: Thiết kế riêng biệt cho từng người.'
    },
    cognitive: {
      ipa: '/ˈkɒɡnətɪv/', pos: 'adj', level: 'C1',
      meaning: 'thuộc về nhận thức, tư duy trí tuệ',
      example: 'Reading regularly strengthens cognitive skills and memory.',
      mnemonic: 'Gốc Latin "cognoscere" (nhận biết): Liên quan đến bộ não xử lý thông tin.'
    },
    retention: {
      ipa: '/rɪˈtenʃn/', pos: 'noun', level: 'C1',
      meaning: 'khả năng ghi nhớ, lưu giữ thông tin',
      example: 'Active recall dramatically improves long-term vocabulary retention.',
      mnemonic: 'Danh từ của retain (giữ lại): Giữ kiến thức ở lại lâu trong trí nhớ.'
    },
    terminology: {
      ipa: '/ˌtɜːrməˈnɒlədʒi/', pos: 'noun', level: 'C1',
      meaning: 'thuật ngữ chuyên ngành',
      example: 'Medical students must master complex anatomical terminology.',
      mnemonic: 'Term (thuật ngữ) + ology (ngành học): Hệ thống từ vựng chuyên môn.'
    },
    authentic: {
      ipa: '/ɔːˈθentɪk/', pos: 'adj', level: 'B2',
      meaning: 'xác thực, nguyên bản, thực tế đời sống',
      example: 'Learning from authentic articles builds natural language intuition.',
      mnemonic: 'Au-then-tic: Hàng thật chính gốc (liên hệ với author - tác giả gốc).'
    },
    comprehension: {
      ipa: '/ˌkɒmprɪˈhenʃn/', pos: 'noun', level: 'B2',
      meaning: 'khả năng đọc hiểu, sự lĩnh hội',
      example: 'Context clues play a vital role in reading comprehension.',
      mnemonic: 'Comprehend (hiểu thấu): Nắm bắt trọn vẹn ý nghĩa văn bản.'
    },
    sustainable: {
      ipa: '/səˈsteɪnəbl/', pos: 'adj', level: 'B2',
      meaning: 'bền vững, duy trì được lâu dài',
      example: 'Fifteen minutes a day is a sustainable study habit.',
      mnemonic: 'Sustain (duy trì) + able: Có thể giữ vững lâu dài mà không kiệt sức.'
    },
    emphasize: {
      ipa: '/ˈemfəsaɪz/', pos: 'verb', level: 'B2',
      meaning: 'nhấn mạnh, làm nổi bật tầm quan trọng',
      example: 'Linguists emphasize learning words inside complete sentences.',
      mnemonic: 'Emphasis (sự nhấn mạnh) + ize: Tô đậm ý quan trọng nhất.'
    },
    complement: {
      ipa: '/ˈkɒmplɪment/', pos: 'verb', level: 'C1',
      meaning: 'bổ trợ, làm hoàn thiện lẫn nhau',
      example: 'AI tools complement human teachers rather than replacing them.',
      mnemonic: 'Khác với compliment (khen): Comple-ment giống complete (làm đầy đủ thêm).'
    },
    deliberate: {
      ipa: '/dɪˈlɪbərət/', pos: 'adj', level: 'C1',
      meaning: 'có chủ đích, có suy tính kỹ lưỡng',
      example: 'Mastery requires deliberate practice focusing on weak areas.',
      mnemonic: 'De-libra-te: Cân nhắc kỹ trên bàn cân (libra = cái cân) trước khi làm.'
    },
    consistent: {
      ipa: '/kənˈsɪstənt/', pos: 'adj', level: 'B2',
      meaning: 'nhất quán, kiên trì đều đặn',
      example: 'Consistent daily review beats cramming before an exam.',
      mnemonic: 'Con-sist-ent: Đứng vững (sist) đều đặn ngày này qua ngày khác.'
    },
    indispensable: {
      ipa: '/ˌɪndɪˈspensəbl/', pos: 'adj', level: 'C1',
      meaning: 'không thể thiếu, tối quan trọng',
      example: 'A rich vocabulary is indispensable for academic writing.',
      mnemonic: 'In (không) + dispense (bỏ đi) + able: Thứ quan trọng không thể bỏ đi được.'
    },
    fragile: {
      ipa: '/ˈfrædʒaɪl/', pos: 'adj', level: 'B2',
      meaning: 'mong manh, dễ vỡ, dễ phai mờ',
      example: 'Newly learned words remain fragile without spaced review.',
      mnemonic: 'Fra-gile (cùng gốc fracture - gãy vỡ): Hàng dễ vỡ cần nâng niu.'
    },
    permanent: {
      ipa: '/ˈpɜːrmənənt/', pos: 'adj', level: 'B1',
      meaning: 'vĩnh viễn, lâu bền, cố định',
      example: 'Repeated exposure turns temporary notes into permanent knowledge.',
      mnemonic: 'Per (xuyên suốt) + manere (ở lại): Tồn tại bền vững mãi mãi.'
    },
    lexical: {
      ipa: '/ˈleksɪkl/', pos: 'adj', level: 'C1',
      meaning: 'thuộc về từ vựng',
      example: 'IELTS examiners evaluate your lexical resource carefully.',
      mnemonic: 'Lexicon (từ điển) -> lexical: Mọi thứ liên quan đến vốn từ.'
    },
    fluency: {
      ipa: '/ˈfluːənsi/', pos: 'noun', level: 'B2',
      meaning: 'sự trôi chảy, lưu loát',
      example: 'Speaking fluency improves when you think in phrases, not single words.',
      mnemonic: 'Flow / Fluent (chảy mượt): Nói năng trôi chảy như dòng nước.'
    },
    articulate: {
      ipa: '/ɑːrˈtɪkjuleɪt/', pos: 'verb', level: 'C1',
      meaning: 'diễn đạt rõ ràng, mạch lạc',
      example: 'She can articulate complex technical ideas in simple terms.',
      mnemonic: 'Art-iculate: Diễn đạt ngôn từ rõ nét và nghệ thuật (art).'
    },
    cultivate: {
      ipa: '/ˈkʌltɪveɪt/', pos: 'verb', level: 'C1',
      meaning: 'trau dồi, vun đắp, nuôi dưỡng (thói quen, kỹ năng)',
      example: 'Great readers cultivate curiosity about unfamiliar concepts.',
      mnemonic: 'Cùng gốc với agriculture (canh tác): Gieo trồng và chăm bẵm thói quen tốt.'
    },
    neural: {
      ipa: '/ˈnjʊərəl/', pos: 'adj', level: 'C1',
      meaning: 'thuộc về thần kinh, mạng nơ-ron',
      example: 'Writing sentences builds stronger neural connections in the brain.',
      mnemonic: 'Neuron (tế bào thần kinh) -> neural: Đường dẫn truyền trong não bộ.'
    },
    passive: {
      ipa: '/ˈpæsɪv/', pos: 'adj', level: 'B2',
      meaning: 'thụ động, bị động',
      example: 'Passive rereading is far less effective than active testing.',
      mnemonic: 'Đối lập với Active (chủ động): Ngồi yên tiếp nhận mà không tương tác.'
    },
    autonomous: {
      ipa: '/ɔːˈtɒnəməs/', pos: 'adj', level: 'C1',
      meaning: 'tự chủ, độc lập tự giác',
      example: 'Digital tools empower students to become autonomous learners.',
      mnemonic: 'Auto (tự mình) + nomos (luật lệ): Tự làm chủ việc học của chính mình.'
    },
    foster: {
      ipa: '/ˈfɒstər/', pos: 'verb', level: 'C1',
      meaning: 'thúc đẩy, nuôi dưỡng, khích lệ phát triển',
      example: 'Open discussions foster creative thinking in the classroom.',
      mnemonic: 'Fos-ter: Chăm sóc, nâng đỡ cho một ý tưởng hay tài năng lớn lên.'
    },
    resilient: {
      ipa: '/rɪˈzɪliənt/', pos: 'adj', level: 'B2',
      meaning: 'kiên cường, có khả năng phục hồi nhanh',
      example: 'Children are often remarkably resilient in the face of adversity.',
      mnemonic: 'Re-sili-ent: Bật nảy lại (re-salire) như lò xo sau khó khăn.'
    },
    ubiquitous: {
      ipa: '/juːˈbɪkwɪtəs/', pos: 'adj', level: 'C1',
      meaning: 'phổ biến khắp nơi, đâu đâu cũng có',
      example: 'Smartphones have become ubiquitous in modern daily life.',
      mnemonic: 'U-bi-quit-ous: Đi đâu (ubi) cũng bắt gặp sự hiện diện của nó.'
    },
    mitigate: {
      ipa: '/ˈmɪtɪɡeɪt/', pos: 'verb', level: 'C1',
      meaning: 'giảm nhẹ, làm dịu bớt (rủi ro, thiệt hại)',
      example: 'Planting trees along coastlines helps mitigate flooding damage.',
      mnemonic: 'Miti-gate: Đóng cổng (gate) chắn gió để giảm nhẹ thiệt hại.'
    },
    pragmatic: {
      ipa: '/præɡˈmætɪk/', pos: 'adj', level: 'C1',
      meaning: 'thực tế, thực dụng (ưu tiên hiệu quả)',
      example: 'We need a pragmatic approach to solve this budget crisis.',
      mnemonic: 'Prag-matic: Đề cao hành động thực tiễn hơn lý thuyết suông.'
    },
    ephemeral: {
      ipa: '/ɪˈfemərəl/', pos: 'adj', level: 'C2',
      meaning: 'ngắn ngủi, phù du, chóng tàn',
      example: 'Viral trends on social media are notoriously ephemeral.',
      mnemonic: 'E-phemer-al: Như cánh phù du chỉ rực rỡ trong một ngày ngắn ngủi.'
    },
    catalyst: {
      ipa: '/ˈkætəlɪst/', pos: 'noun', level: 'B2',
      meaning: 'chất xúc tác, nhân tố thúc đẩy thay đổi',
      example: 'The new policy acted as a catalyst for rapid economic growth.',
      mnemonic: 'Cata-lyst: Chất xúc tác trong hóa học kích hoạt sự bùng nổ.'
    },
    scrutinize: {
      ipa: '/ˈskruːtənaɪz/', pos: 'verb', level: 'C1',
      meaning: 'xem xét kỹ lưỡng, soi xét từng chi tiết',
      example: 'Auditors were hired to scrutinize the financial statements.',
      mnemonic: 'Scru-tinize: Soi từng chi tiết nhỏ xíu (tiny) dưới kính lúp.'
    },
    ambiguous: {
      ipa: '/æmˈbɪɡjuəs/', pos: 'adj', level: 'B2',
      meaning: 'mơ hồ, nhập nhằng, đa nghĩa',
      example: 'Avoid ambiguous wording when drafting legal agreements.',
      mnemonic: 'Ambi (cả hai phía): Đi về hai hướng cùng lúc nên không rõ ràng.'
    },
    negotiate: {
      ipa: '/nɪˈɡəʊʃieɪt/', pos: 'verb', level: 'B2',
      meaning: 'đàm phán, thương lượng',
      example: 'Our team managed to negotiate a favorable contract.',
      mnemonic: 'Ne-go-tiate: Cùng ngồi lại bàn bạc để đôi bên cùng tiến (go).'
    },
    lucrative: {
      ipa: '/ˈluːkrətɪv/', pos: 'adj', level: 'C1',
      meaning: 'sinh lời cao, béo bở',
      example: 'Enterprise software remains a highly lucrative industry.',
      mnemonic: 'Lucra-tive: Mang lại nhiều lợi lộc, tiền tài (lucre).'
    },
    benchmark: {
      ipa: '/ˈbentʃmɑːrk/', pos: 'noun', level: 'B2',
      meaning: 'chuẩn đối sánh, tiêu chuẩn tham chiếu',
      example: 'This processor sets a new industry benchmark for efficiency.',
      mnemonic: 'Dấu khắc (mark) trên bàn thợ (bench) làm thước đo chuẩn.'
    },
    streamline: {
      ipa: '/ˈstriːmlaɪn/', pos: 'verb', level: 'C1',
      meaning: 'tinh gọn, tối ưu hóa quy trình',
      example: 'Automation helped streamline our customer onboarding workflow.',
      mnemonic: 'Stream-line: Làm quy trình trôi chảy thẳng mượt như dòng suối.'
    },
    innovation: {
      ipa: '/ˌɪnəˈveɪʃn/', pos: 'noun', level: 'B2',
      meaning: 'sự đổi mới sáng tạo, cải tiến đột phá',
      example: 'Continuous innovation keeps technology companies competitive.',
      mnemonic: 'In + nova (mới): Đưa cái mới mẻ vào thực tiễn.'
    },
    paradigm: {
      ipa: '/ˈpærədaɪm/', pos: 'noun', level: 'C1',
      meaning: 'mô hình tư duy, hệ quy chiếu chuẩn mực',
      example: 'Generative AI represents a major paradigm shift in software.',
      mnemonic: 'Para-digm (đọc là pa-ra-đaim): Khuôn mẫu tư duy cốt lõi.'
    },
    meticulous: {
      ipa: '/məˈtɪkjələs/', pos: 'adj', level: 'C1',
      meaning: 'tỉ mỉ, kỹ càng, chu đáo từng chi tiết',
      example: 'She kept meticulous notes throughout the research project.',
      mnemonic: 'Me-ticu-lous: Cẩn thận tích (tick) kiểm tra từng mục nhỏ.'
    },
    inevitable: {
      ipa: '/ɪnˈevɪtəbl/', pos: 'adj', level: 'B2',
      meaning: 'tất yếu, không thể tránh khỏi',
      example: 'Mistakes are an inevitable part of learning a new language.',
      mnemonic: 'In (không) + evit (né tránh) + able: Chắc chắn sẽ xảy ra.'
    },
    versatile: {
      ipa: '/ˈvɜːrsətaɪl/', pos: 'adj', level: 'B2',
      meaning: 'đa năng, linh hoạt nhiều công dụng',
      example: 'Python is a versatile programming language used in AI and web.',
      mnemonic: 'Versa-tile: Xoay chuyển (verse) linh hoạt trong mọi tình huống.'
    },
    eloquent: {
      ipa: '/ˈeləkwənt/', pos: 'adj', level: 'C1',
      meaning: 'hùng hồn, có tài ăn nói thuyết phục',
      example: 'Her eloquent speech inspired everyone at the conference.',
      mnemonic: 'E-loqu-ent (gốc loqui = nói): Lời nói tuôn trào đầy sức thuyết phục.'
    },
    obsolete: {
      ipa: '/ˌɒbsəˈliːt/', pos: 'adj', level: 'C1',
      meaning: 'lỗi thời, cổ lỗ, không còn dùng nữa',
      example: 'Floppy disks became obsolete decades ago.',
      mnemonic: 'Ob-so-lete: Đã cũ kỹ bị bỏ xó bên lề.'
    },
    profound: {
      ipa: '/prəˈfaʊnd/', pos: 'adj', level: 'C1',
      meaning: 'sâu sắc, thâm thúy, tác động lớn',
      example: 'Books can have a profound impact on how we view the world.',
      mnemonic: 'Pro-found: Chạm tới tầng sâu nhất (found = đáy/nền tảng).'
    },
    collaborate: {
      ipa: '/kəˈlæbəreɪt/', pos: 'verb', level: 'B2',
      meaning: 'hợp tác, cộng tác cùng làm việc',
      example: 'Designers and engineers collaborate closely on user experience.',
      mnemonic: 'Co (cùng nhau) + labor (lao động): Chung sức làm việc.'
    },
    empirical: {
      ipa: '/ɪmˈpɪrɪkl/', pos: 'adj', level: 'C1',
      meaning: 'dựa trên thực nghiệm, bằng chứng quan sát thực tế',
      example: 'Scientists demanded empirical evidence to support the claim.',
      mnemonic: 'Em-piri-cal (cùng gốc experiment): Phải qua thí nghiệm kiểm chứng.'
    },
    coherent: {
      ipa: '/kəʊˈhɪərənt/', pos: 'adj', level: 'C1',
      meaning: 'mạch lạc, chặt chẽ, ăn khớp logic',
      example: 'A good essay presents a coherent argument from start to finish.',
      mnemonic: 'Co (cùng) + here (dính kết): Các ý gắn kết chặt chẽ với nhau.'
    },
    fluctuate: {
      ipa: '/ˈflʌktʃueɪt/', pos: 'verb', level: 'C1',
      meaning: 'dao động, biến động lên xuống thất thường',
      example: 'Energy prices tend to fluctuate during winter months.',
      mnemonic: 'Fluc-tuate (gốc flux = dòng chảy): Lên xuống dập dềnh như sóng nước.'
    },
    incentive: {
      ipa: '/ɪnˈsentɪv/', pos: 'noun', level: 'B2',
      meaning: 'động lực khuyến khích, phần thưởng khích lệ',
      example: 'Streak badges provide an extra incentive to study every day.',
      mnemonic: 'In-cent-ive: Khoản thưởng khích lệ tinh thần hăng hái hơn.'
    },
    vulnerability: {
      ipa: '/ˌvʌlnərəˈbɪləti/', pos: 'noun', level: 'C1',
      meaning: 'điểm yếu, lỗ hổng dễ bị tổn thương',
      example: 'Security teams patched a critical vulnerability in the server.',
      mnemonic: 'Vulnerable (dễ tổn thương): Điểm sơ hở cần được bảo vệ.'
    },
    curiosity: {
      ipa: '/ˌkjʊəriˈɒsəti/', pos: 'noun', level: 'B1',
      meaning: 'sự tò mò, lòng ham học hỏi khám phá',
      example: 'Intellectual curiosity drives lifelong personal growth.',
      mnemonic: 'Curious (tò mò) + ity: Ngọn lửa khao khát tìm hiểu điều mới.'
    },
    disciplined: {
      ipa: '/ˈdɪsəplɪnd/', pos: 'adj', level: 'B2',
      meaning: 'có kỷ luật, rèn luyện nghiêm túc',
      example: 'Disciplined learners review their flashcards consistently.',
      mnemonic: 'Discipline (kỷ luật): Kiên định giữ vững nguyên tắc đã đề ra.'
    },
    automation: {
      ipa: '/ˌɔːtəˈmeɪʃn/', pos: 'noun', level: 'B2',
      meaning: 'sự tự động hóa',
      example: 'Intelligent automation saves hours of repetitive manual work.',
      mnemonic: 'Auto (tự động) + mation: Máy móc tự vận hành quy trình.'
    },
    encounter: {
      ipa: '/ɪnˈkaʊntər/', pos: 'verb', level: 'B2',
      meaning: 'bắt gặp, chạm trán, đối mặt với',
      example: 'Highlight unfamiliar phrases whenever you encounter them.',
      mnemonic: 'En + counter: Tình cờ đối diện trực tiếp với điều gì đó.'
    },
    transform: {
      ipa: '/trænsˈfɔːrm/', pos: 'verb', level: 'B1',
      meaning: 'chuyển đổi, biến đổi hoàn toàn',
      example: 'Technology continues to transform modern classrooms.',
      mnemonic: 'Trans (vượt qua) + form (hình dạng): Lột xác sang diện mạo mới.'
    },
    unfamiliar: {
      ipa: '/ˌʌnfəˈmɪliər/', pos: 'adj', level: 'B1',
      meaning: 'xa lạ, chưa quen thuộc',
      example: 'Infer the meaning of unfamiliar words from surrounding context.',
      mnemonic: 'Un (không) + familiar (quen thuộc): Mới lạ chưa từng gặp.'
    },
    significantly: {
      ipa: '/sɪɡˈnɪfɪkəntli/', pos: 'adv', level: 'B2',
      meaning: 'một cách đáng kể, rõ rệt',
      example: 'Context-based learning improves recall significantly.',
      mnemonic: 'Significant (quan trọng/lớn) + ly: Tăng lên ở mức tạo ra dấu ấn rõ ràng.'
    },
    repetition: {
      ipa: '/ˌrepəˈtɪʃn/', pos: 'noun', level: 'B2',
      meaning: 'sự lặp lại, ôn tập nhiều lần',
      example: 'Spaced repetition schedules reviews right before you forget.',
      mnemonic: 'Danh từ của repeat (lặp lại): Chìa khóa khắc sâu trí nhớ.'
    },
    association: {
      ipa: '/əˌsəʊsiˈeɪʃn/', pos: 'noun', level: 'B2',
      meaning: 'sự liên tưởng, mối liên kết',
      example: 'Vivid mental images create strong memory associations.',
      mnemonic: 'Associate (kết nối): Sợi dây móc nối ý niệm mới vào điều đã biết.'
    }
  };

  // Stopwords & super common A1/A2 words ignored during raw article extraction
  const COMMON_STOPWORDS = new Set([
    'the','and','for','that','this','with','from','have','has','had','not','are','was','were','been',
    'being','will','would','could','should','can','may','might','must','shall','into','onto','upon',
    'than','then','them','they','their','theirs','there','these','those','what','when','where','which',
    'while','who','whom','whose','why','how','all','any','both','each','few','more','most','other',
    'some','such','only','own','same','so','too','very','just','also','even','now','new','one','two',
    'first','last','long','great','little','good','bad','high','low','old','young','right','left',
    'make','made','making','take','took','taken','give','gave','given','get','got','use','used','using',
    'work','works','working','help','helps','helped','need','needs','needed','know','known','think',
    'thought','see','seen','come','came','want','look','find','found','tell','told','ask','asked',
    'seem','feel','try','leave','call','keep','kept','let','begin','show','hear','play','run','move',
    'like','live','believe','hold','bring','happen','write','provide','sit','stand','lose','pay',
    'meet','include','continue','set','learn','learning','learners','learner','student','students',
    'word','words','list','lists','study','studies','time','times','year','years','day','days','way',
    'ways','thing','things','man','men','woman','women','life','child','children','world','school',
    'state','family','group','country','problem','hand','part','place','case','week','company',
    'system','program','question','government','number','night','point','home','water','room','mother',
    'area','money','story','fact','month','lot','book','eye','job','business','issue','side','kind',
    'head','house','service','friend','father','power','hour','game','line','end','member','law','car',
    'city','community','name','president','team','minute','idea','kid','body','information','back',
    'parent','face','others','level','office','door','health','person','art','war','history','party',
    'result','change','morning','reason','research','girl','guy','moment','air','teacher','force',
    'education','modern','rather','forcing','based','within','becomes','however','replace','remains',
    'short','term','their','far','stronger','readers','human','truly','lifelong','artificial',
    'intelligence','technology','reading','sentences','concepts','memories','patterns','instruction',
    'platforms','passages','educators','combining','ultimately','furthermore','actively','transferring'
  ]);

  function normalizeGeminiModel(modelStr) {
    const m = (modelStr || '').trim();
    if (!m || /^gemini-(1\.5|2\.0|2\.5)/i.test(m)) return 'gemini-4-hydrogen';
    return m;
  }

  function getSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
      if (parsed.provider !== 'openai') {
        parsed.model = normalizeGeminiModel(parsed.model);
      }
      return parsed;
    } catch (_) {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(newSettings) {
    const merged = { ...getSettings(), ...newSettings };
    if (merged.apiKey && merged.provider === 'smart-local') {
      // Auto-upgrade to Gemini if user enters a Gemini key starting with AIza
      if (merged.apiKey.trim().startsWith('AIza')) {
        merged.provider = 'gemini';
      }
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return merged;
  }

  function isCloudConfigured() {
    const s = getSettings();
    return (s.provider === 'gemini' || s.provider === 'openai') && s.apiKey.trim().length > 8;
  }

  function getActiveModeLabel() {
    const s = getSettings();
    if (s.provider === 'gemini' && s.apiKey.trim()) {
      return `✨ Gemini AI (${normalizeGeminiModel(s.model)})`;
    }
    if (s.provider === 'openai' && s.apiKey.trim()) {
      return `✨ Cloud AI (${s.model || 'gpt-4o-mini'})`;
    }
    return '⚡ Smart Local AI (Sẵn sàng)';
  }

  function parseJsonSafely(text) {
    if (!text) throw new Error('Empty AI response');
    let cleaned = String(text).trim();
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    try {
      return JSON.parse(cleaned);
    } catch (_) {
      const arrMatch = cleaned.match(/\[[\s\S]*\]/);
      if (arrMatch) return JSON.parse(arrMatch[0]);
      const objMatch = cleaned.match(/\{[\s\S]*\}/);
      if (objMatch) return JSON.parse(objMatch[0]);
      throw new Error('Không thể phân tích cấu trúc JSON từ phản hồi AI.');
    }
  }

  async function callCloudLLM(systemPrompt, userPrompt, expectJson = false) {
    const s = getSettings();
    const apiKey = (s.apiKey || '').trim();
    if (!apiKey) throw new Error('Chưa cấu hình API Key.');

    if (s.provider === 'gemini') {
      const model = normalizeGeminiModel(s.model);
      const url = 'https://generativelanguage.googleapis.com/v1/interactions';
      const body = {
        model,
        system_instruction: systemPrompt,
        input: userPrompt,
        store: false
      };
      if (expectJson) {
        body.response_format = {
          type: 'text',
          mime_type: 'application/json'
        };
      }
      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify(body)
      });
      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        const msg = errData?.error?.message || errData?.errors?.[0]?.message || `Gemini Interactions HTTP ${resp.status}`;
        throw new Error(msg);
      }
      const data = await resp.json();
      const steps = Array.isArray(data?.steps) ? data.steps : [];
      const textParts = [];
      for (const step of steps) {
        if (step?.type === 'model_output' && Array.isArray(step.content)) {
          for (const part of step.content) {
            if (part?.type === 'text' && part.text) textParts.push(part.text);
          }
        }
      }
      const text = textParts.join('') || data?.output_text || '';
      return expectJson ? parseJsonSafely(text) : text.trim();
    }

    if (s.provider === 'openai') {
      const baseUrl = (s.baseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
      const model = (s.model || 'gpt-4o-mini').trim();
      const resp = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          temperature: expectJson ? 0.35 : 0.65,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ]
        })
      });
      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        const msg = errData?.error?.message || `OpenAI HTTP ${resp.status}`;
        throw new Error(msg);
      }
      const data = await resp.json();
      const text = data?.choices?.[0]?.message?.content || '';
      return expectJson ? parseJsonSafely(text) : text.trim();
    }

    throw new Error('Nhà cung cấp AI không hợp lệ.');
  }

  async function testConnection(tempSettings) {
    const prev = getSettings();
    if (tempSettings) saveSettings(tempSettings);
    try {
      const s = getSettings();
      if (s.provider === 'smart-local') {
        return { ok: true, message: 'Chế độ Smart Local AI luôn sẵn sàng hoạt động (không cần API Key)!' };
      }
      const reply = await callCloudLLM(
        'You are a helpful assistant. Reply in Vietnamese under 15 words.',
        'Hãy chào người dùng VocabAI Studio trong 1 câu ngắn!',
        false
      );
      return { ok: true, message: `Kết nối thành công! Phản hồi: "${reply}"` };
    } catch (err) {
      if (tempSettings) localStorage.setItem(STORAGE_KEY, JSON.stringify(prev));
      return { ok: false, message: `Lỗi kết nối: ${err.message}` };
    }
  }

  // Morphological & Heuristic Analyzer for arbitrary English words
  function normalizeLemma(word) {
    const lower = word.toLowerCase().trim();
    if (LEXICAL_DB[lower]) return lower;
    const candidates = [
      lower.replace(/ies$/, 'y'),
      lower.replace(/ied$/, 'y'),
      lower.replace(/ing$/, ''),
      lower.replace(/ing$/, 'e'),
      lower.replace(/ed$/, ''),
      lower.replace(/ed$/, 'e'),
      lower.replace(/es$/, ''),
      lower.replace(/s$/, ''),
      lower.replace(/ly$/, '')
    ];
    for (const c of candidates) {
      if (c.length >= 3 && LEXICAL_DB[c]) return c;
    }
    return lower;
  }

  function inferMorphology(word) {
    const w = word.toLowerCase().trim();
    if (/(tion|sion|ment|ness|ity|ance|ence|ship|ism|ist|logy|tude)$/.test(w)) {
      return { pos: 'noun', level: w.length >= 10 ? 'C1' : 'B2' };
    }
    if (/(ous|ive|able|ible|al|ic|ical|ful|less|ent|ant|ary)$/.test(w)) {
      return { pos: 'adj', level: w.length >= 9 ? 'C1' : 'B2' };
    }
    if (/(ize|ise|ate|ify|en)$/.test(w)) {
      return { pos: 'verb', level: 'B2' };
    }
    if (/ly$/.test(w)) {
      return { pos: 'adv', level: 'B2' };
    }
    return { pos: 'noun/verb', level: w.length >= 9 ? 'C1' : 'B2' };
  }

  function buildSmartMnemonic(word, meaning, pos) {
    const w = word.toLowerCase();
    const lemma = normalizeLemma(w);
    if (LEXICAL_DB[lemma]?.mnemonic) return LEXICAL_DB[lemma].mnemonic;

    if (w.startsWith('un') || w.startsWith('in') || w.startsWith('im') || w.startsWith('ir')) {
      const root = w.slice(2);
      return `Tiền tố phủ định "${w.slice(0, 2)}-" + gốc "${root}" → gợi nhớ nghĩa "${meaning || 'trái ngược với gốc từ'}".`;
    }
    if (w.startsWith('re')) {
      return `Tiền tố "re-" (lặp lại / quay lại) + "${w.slice(2)}" → liên tưởng hành động/trạng thái "${meaning || word}" lặp lại mạnh mẽ.`;
    }
    if (w.startsWith('trans')) {
      return `Tiền tố "trans-" (vượt qua / chuyển đổi) → hình dung sự dịch chuyển sang trạng thái "${meaning || word}".`;
    }
    if (w.endsWith('tion') || w.endsWith('ment')) {
      return `Hậu tố danh từ "-${w.slice(-4)}" chỉ quá trình/kết quả → gắn từ "${word}" với hình ảnh thực tế của "${meaning || 'khái niệm này'}".`;
    }
    const syllables = w.match(/[aeiouy]+[^aeiouy]*/g) || [w];
    return `Tách âm "${syllables.join('-')}" (${pos || 'vocab'}) → đặt trong hình ảnh sống động gắn liền với nghĩa "${meaning || word}".`;
  }

  async function fetchPublicDictionaryHint(word) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2200);
    try {
      const resp = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word.toLowerCase())}`, {
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!resp.ok) return null;
      const data = await resp.json();
      const entry = data?.[0];
      if (!entry) return null;
      const ipa = entry.phonetic || (entry.phonetics?.find(p => p.text)?.text) || '';
      const firstMeaning = entry.meanings?.[0];
      const pos = firstMeaning?.partOfSpeech || '';
      const defObj = firstMeaning?.definitions?.find(d => d.example) || firstMeaning?.definitions?.[0];
      return {
        ipa,
        pos,
        englishDef: defObj?.definition || '',
        example: defObj?.example || ''
      };
    } catch (_) {
      clearTimeout(timer);
      return null;
    }
  }

  const COMMON_VI_GLOSSARY = {
    'do exercise': 'tập thể dục',
    'do gardening': 'làm vườn',
    'do homework': 'làm bài tập về nhà',
    'do karate': 'tập võ karate',
    'do nothing': 'không làm gì cả',
    'do yoga': 'tập yoga',
    'do housework': 'làm việc nhà',
    'do sport': 'chơi thể thao',
    'go fishing': 'đi câu cá',
    'go cycling': 'đi đạp xe',
    'go swimming': 'đi bơi',
    'go running': 'đi chạy bộ',
    'go hiking': 'đi bộ đường dài / leo núi',
    'go shopping': 'đi mua sắm',
    'go surfing': 'đi lướt sóng',
    'go clubbing': 'đi câu lạc bộ đêm',
    'go jogging': 'đi chạy bộ chậm',
    'go home': 'về nhà',
    'play games': 'chơi trò chơi',
    'play cards': 'chơi bài',
    'play football': 'chơi bóng đá',
    'play tennis': 'chơi quần vợt',
    'play the piano': 'chơi đàn piano',
    'play golf': 'chơi gôn',
    'footballer': 'cầu thủ bóng đá',
    'runner': 'người chạy bộ / vận động viên chạy',
    'boxer': 'võ sĩ quyền anh',
    'swimmer': 'vận động viên bơi lội',
    'golfer': 'tay gôn / người chơi gôn',
    'surfer': 'người lướt sóng',
    'tennis player': 'tay vợt / cầu thủ quần vợt',
    'squash player': 'người chơi bóng quần',
    'baseball player': 'cầu thủ bóng chày',
    'chess player': 'kỳ thủ cờ vua',
    'athlete': 'vận động viên điền kinh',
    'cyclist': 'người đi / đua xe đạp',
    'gymnast': 'vận động viên thể dục dụng cụ',
    'racing driver': 'tay đua ô tô',
    'motorcyclist': 'người đi / đua xe mô tô',
    'by bicycle': 'bằng xe đạp',
    'by bus': 'bằng xe buýt',
    'by lorry': 'bằng xe tải',
    'by motorbike': 'bằng xe máy',
    'by plane': 'bằng máy bay',
    'by train': 'bằng tàu hỏa',
    'in my car': 'trong ô tô của tôi',
    'in a taxi': 'trong xe taxi',
    'on a ferry': 'trên phà',
    'on a ship': 'trên tàu thủy',
    'on foot': 'đi bộ'
  };

  async function localEnrichSingleWord(item, sourceSentence = '') {
    const rawWord = (item.word || '').trim();
    const lemma = normalizeLemma(rawWord);
    const lowerRaw = rawWord.toLowerCase();
    const known = LEXICAL_DB[lowerRaw] || LEXICAL_DB[lemma];
    const glossaryMeaning = COMMON_VI_GLOSSARY[lowerRaw] || '';
    const morph = inferMorphology(rawWord);

    let dictHint = null;
    const isMultiWord = /\s/.test(rawWord);
    if (!known && !glossaryMeaning && !isMultiWord && (!item.ipa || !item.example || !item.meaning)) {
      dictHint = await fetchPublicDictionaryHint(lemma);
    }

    const pos = item.pos || known?.pos || dictHint?.pos || (isMultiWord ? 'phrase' : morph.pos);
    const ipa = item.ipa || known?.ipa || dictHint?.ipa || `/${rawWord.toLowerCase()}/`;
    const level = item.level || known?.level || (isMultiWord ? 'A2-B1' : morph.level);
    const meaning = item.meaning
      || known?.meaning
      || glossaryMeaning
      || (dictHint?.englishDef ? `[EN] ${dictHint.englishDef}` : `Từ vựng (${pos}) — nhấn sửa để bổ sung nghĩa tiếng Việt`);
    const example = item.example
      || sourceSentence
      || known?.example
      || dictHint?.example
      || `Mastering the word "${rawWord}" helps express ideas with greater precision.`;
    const mnemonic = item.mnemonic || known?.mnemonic || buildSmartMnemonic(rawWord, meaning, pos);

    return {
      ...item,
      word: known && rawWord === rawWord.toLowerCase() && !LEXICAL_DB[rawWord] ? lemma : rawWord,
      ipa,
      pos,
      level,
      meaning,
      example,
      mnemonic
    };
  }

  /**
   * 1. Extract key vocabulary from unstructured English text / uploaded article
   */
  async function extractVocabFromText(rawText, options = {}) {
    const maxWords = options.maxWords || 10;
    const trimmedText = String(rawText || '').trim();
    if (!trimmedText) return [];

    if (isCloudConfigured()) {
      try {
        const sys = `Bạn là chuyên gia ngôn ngữ học IELTS/TOEIC. Hãy trích xuất tối đa ${maxWords} từ vựng tiếng Anh đắt giá, học thuật hoặc hữu ích nhất (trình độ B1-C2) từ văn bản người dùng tải lên.
Trả về ĐÚNG MỘT MẢNG JSON các object có cấu trúc:
[
  {
    "word": "từ nguyên mẫu tiếng Anh",
    "ipa": "/phiên âm IPA/",
    "pos": "noun | verb | adj | adv",
    "level": "B1 | B2 | C1 | C2",
    "meaning": "nghĩa tiếng Việt ngắn gọn, chuẩn xác trong ngữ cảnh",
    "example": "trích câu gốc chứa từ đó trong văn bản (hoặc câu ví dụ tự nhiên)",
    "mnemonic": "mẹo ghi nhớ thú vị bằng tiếng Việt (chiết tự, âm thanh tương tự hoặc hình ảnh)"
  }
]`;
        const result = await callCloudLLM(sys, `Văn bản cần trích xuất từ vựng:\n"""\n${trimmedText.slice(0, 8000)}\n"""`, true);
        if (Array.isArray(result) && result.length > 0) {
          return result.slice(0, maxWords).map(w => ({
            word: String(w.word || '').trim(),
            ipa: String(w.ipa || '').trim(),
            pos: String(w.pos || 'vocab').trim(),
            level: String(w.level || 'B2').trim(),
            meaning: String(w.meaning || '').trim(),
            example: String(w.example || '').trim(),
            mnemonic: String(w.mnemonic || '').trim()
          })).filter(w => w.word && w.meaning);
        }
      } catch (err) {
        console.warn('[VocabAI] Cloud extract failed, falling back to Smart Local AI:', err);
      }
    }

    // Smart Local AI Extraction Pipeline
    const sentences = trimmedText
      .replace(/\r\n/g, '\n')
      .split(/(?<=[.!?])\s+|\n+/)
      .map(s => s.trim())
      .filter(s => s.length > 12);

    const tokenMatches = trimmedText.match(/\b[A-Za-z][A-Za-z-]{3,20}\b/g) || [];
    const candidateMap = new Map();

    for (const rawToken of tokenMatches) {
      const lower = rawToken.toLowerCase();
      if (COMMON_STOPWORDS.has(lower)) continue;
      const lemma = normalizeLemma(lower);
      if (COMMON_STOPWORDS.has(lemma) || lemma.length < 5) continue;

      if (!candidateMap.has(lemma)) {
        const inDb = Boolean(LEXICAL_DB[lemma] || LEXICAL_DB[lower]);
        let score = lemma.length;
        if (inDb) score += 30;
        if (/(tion|ment|ity|ous|ive|able|ible|ize|ate|ent|ant|ical)$/.test(lemma)) score += 8;

        const matchingSentence = sentences.find(s =>
          new RegExp(`\\b${rawToken.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i').test(s)
        ) || '';

        candidateMap.set(lemma, {
          word: LEXICAL_DB[lower] ? lower : lemma,
          rawToken,
          score,
          sentence: matchingSentence
        });
      }
    }

    const sortedCandidates = Array.from(candidateMap.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, maxWords);

    const enriched = [];
    for (const c of sortedCandidates) {
      const item = await localEnrichSingleWord({ word: c.word }, c.sentence);
      enriched.push(item);
    }
    return enriched;
  }

  /**
   * 2. Enrich incomplete uploaded vocabulary items (fill missing IPA, meaning, POS, example, mnemonic)
   */
  async function enrichWordList(items) {
    if (!Array.isArray(items) || items.length === 0) return [];

    if (isCloudConfigured()) {
      try {
        const subset = items.slice(0, 25).map(it => ({
          word: it.word,
          meaning: it.meaning || '',
          ipa: it.ipa || '',
          pos: it.pos || '',
          level: it.level || '',
          example: it.example || '',
          mnemonic: it.mnemonic || ''
        }));
        const sys = `Bạn là trợ lý từ vựng AI. Hãy bổ sung đầy đủ các trường còn trống (ipa, pos, level CEFR, meaning tiếng Việt chuẩn xác, example câu tiếng Anh tự nhiên, mnemonic mẹo nhớ tiếng Việt ngắn gọn) cho danh sách từ sau. Giữ nguyên dữ liệu người dùng đã nhập nếu đã đúng. Trả về mảng JSON cùng thứ tự.`;
        const cloudRes = await callCloudLLM(sys, JSON.stringify(subset), true);
        if (Array.isArray(cloudRes) && cloudRes.length > 0) {
          return items.map((orig, idx) => {
            const aiItem = cloudRes[idx];
            if (!aiItem) return orig;
            return {
              ...orig,
              word: aiItem.word || orig.word,
              ipa: orig.ipa || aiItem.ipa || '',
              pos: orig.pos || aiItem.pos || 'vocab',
              level: orig.level || aiItem.level || 'B2',
              meaning: orig.meaning || aiItem.meaning || '',
              example: orig.example || aiItem.example || '',
              mnemonic: orig.mnemonic || aiItem.mnemonic || ''
            };
          });
        }
      } catch (err) {
        console.warn('[VocabAI] Cloud enrich fallback:', err);
      }
    }

    const results = new Array(items.length);
    const CHUNK = 8;
    for (let i = 0; i < items.length; i += CHUNK) {
      const slice = items.slice(i, i + CHUNK);
      const enrichedChunk = await Promise.all(slice.map(it => localEnrichSingleWord(it)));
      for (let j = 0; j < enrichedChunk.length; j++) {
        results[i + j] = enrichedChunk[j];
      }
    }
    return results;
  }

  /**
   * 3. Generate vivid mnemonic for a single word
   */
  async function generateMnemonic(wordObj) {
    if (isCloudConfigured()) {
      try {
        const sys = 'Bạn là chuyên gia siêu trí nhớ tiếng Anh. Hãy tạo 1 mẹo nhớ từ vựng (chiết tự gốc từ, âm thanh tương tự tiếng Việt hoặc hình ảnh liên tưởng hài hước) thật ngắn gọn (tối đa 2 câu) bằng tiếng Việt.';
        const prompt = `Từ: "${wordObj.word}" (${wordObj.pos || ''}) — Nghĩa: "${wordObj.meaning || ''}"`;
        const reply = await callCloudLLM(sys, prompt, false);
        if (reply) return reply;
      } catch (_) { /* fallback */ }
    }
    return buildSmartMnemonic(wordObj.word, wordObj.meaning, wordObj.pos);
  }

  /**
   * 4. Generate a Bilingual Contextual Story weaving target words together
   */
  async function generateContextualStory(wordsArray, topic = 'Công nghệ & Phát triển bản thân') {
    const selected = (wordsArray || []).slice(0, 7);
    if (selected.length === 0) {
      throw new Error('Hãy chọn ít nhất 1 từ vựng để tạo truyện ngữ cảnh.');
    }

    if (isCloudConfigured()) {
      try {
        const wordSummary = selected.map(w => `${w.word} (${w.meaning})`).join(', ');
        const sys = `Bạn là tác giả viết truyện học tiếng Anh song ngữ xuất sắc. Hãy viết một đoạn văn/câu chuyện ngắn (khoảng 110-150 từ) theo chủ đề "${topic}" sử dụng tự nhiên TẤT CẢ các từ vựng được giao.
Trả về JSON theo cấu trúc:
{
  "title": "Tiêu đề hấp dẫn (Song ngữ)",
  "englishStory": "Đoạn văn tiếng Anh, trong đó MỖI từ mục tiêu được bọc trong dấu **từ** để làm nổi bật",
  "vietnameseTranslation": "Bản dịch tiếng Việt mượt mà tương ứng",
  "tip": "1 lời khuyên ngắn về cách dùng cụm từ (collocation) xuất hiện trong bài"
}`;
        const data = await callCloudLLM(sys, `Danh sách từ cần đưa vào bài: ${wordSummary}`, true);
        if (data && data.englishStory) return data;
      } catch (err) {
        console.warn('[VocabAI] Cloud story fallback:', err);
      }
    }

    // Smart Local AI Bilingual Story Weaver
    const sentencesEN = [
      `In an era shaped by "${topic}", ambitious learners quickly realize that success requires an intentional mindset.`
    ];
    const sentencesVI = [
      `Trong kỷ nguyên được định hình bởi "${topic}", những người học giàu khát vọng sớm nhận ra rằng thành công đòi hỏi một tư duy có chủ đích.`
    ];

    selected.forEach((w, idx) => {
      const baseExample = (w.example || `Using ${w.word} effectively creates new opportunities.`).trim();
      const regex = new RegExp(`\\b(${w.word}[a-z]*)\\b`, 'ig');
      let highlighted = baseExample;
      if (regex.test(highlighted)) {
        highlighted = highlighted.replace(regex, '**$1**');
      } else {
        highlighted = `Moreover, embracing **${w.word}** allows individuals to thrive: ${baseExample}`;
      }
      const connectorsEN = ['First,', 'At the same time,', 'In practice,', 'Furthermore,', 'Remarkably,', 'Consequently,', 'Ultimately,'];
      const connectorsVI = ['Trước hết,', 'Đồng thời,', 'Trên thực tế,', 'Hơn thế nữa,', 'Đáng chú ý là,', 'Do đó,', 'Sau cùng,'];
      const prefixEN = /^[A-Z]/.test(highlighted) ? `${connectorsEN[idx % connectorsEN.length]} ${highlighted.charAt(0).toLowerCase()}${highlighted.slice(1)}` : highlighted;
      sentencesEN.push(prefixEN);
      sentencesVI.push(`${connectorsVI[idx % connectorsVI.length]} từ "${w.word}" (${w.meaning}) được vận dụng rõ nét trong ngữ cảnh thực tiễn này.`);
    });

    return {
      title: `📖 Câu chuyện Ngữ cảnh: ${topic}`,
      englishStory: sentencesEN.join(' '),
      vietnameseTranslation: sentencesVI.join(' '),
      tip: `💡 Mẹo học sâu: Hãy đọc to đoạn văn tiếng Anh 2 lần và nhấp vào các từ in đậm để nghe lại phát âm chuẩn IPA!`
    };
  }

  /**
   * 5. AI Tutor: Evaluate user's custom English sentence using a target word
   */
  async function evaluateUserSentence(wordObj, userSentence) {
    const cleanSentence = String(userSentence || '').trim();
    if (!cleanSentence) {
      throw new Error('Vui lòng nhập câu tiếng Anh của bạn trước khi chấm.');
    }

    if (isCloudConfigured()) {
      try {
        const sys = `Bạn là giám khảo IELTS Writing tận tâm. Hãy chấm câu tiếng Anh học viên đặt với từ mục tiêu.
Trả về JSON:
{
  "score": số điểm từ 0 đến 100,
  "verdict": "Xuất sắc! | Rất tốt! | Cần chỉnh nhẹ | Chưa đúng trọng tâm",
  "feedback": "Nhận xét chi tiết bằng tiếng Việt về ngữ pháp, cách dùng từ (collocation) và ngữ cảnh",
  "improvedSentence": "Câu tiếng Anh gợi ý nâng cấp lên chuẩn C1 tự nhiên hơn",
  "vietnameseMeaning": "Nghĩa tiếng Việt của câu nâng cấp"
}`;
        const prompt = `Từ mục tiêu: "${wordObj.word}" (${wordObj.pos} - nghĩa: ${wordObj.meaning}).\nCâu của học viên: "${cleanSentence}"`;
        const res = await callCloudLLM(sys, prompt, true);
        if (res && typeof res.score === 'number') return res;
      } catch (err) {
        console.warn('[VocabAI] Cloud sentence eval fallback:', err);
      }
    }

    // Smart Local AI Sentence Grader
    const targetLower = wordObj.word.toLowerCase();
    const stem = targetLower.length > 5 ? targetLower.slice(0, -2) : targetLower;
    const wordsInSentence = cleanSentence.split(/\s+/).filter(Boolean);
    const hasTarget = new RegExp(`\\b${stem}[a-z]*\\b`, 'i').test(cleanSentence);
    const startsUpper = /^[A-Z"']/.test(cleanSentence);
    const endsPunct = /[.!?]["']?$/.test(cleanSentence);

    let score = 50;
    const notes = [];

    if (hasTarget) {
      score += 28;
      notes.push(`✅ Bạn đã vận dụng đúng từ mục tiêu "${wordObj.word}" (${wordObj.meaning}) trong câu.`);
    } else {
      score -= 25;
      notes.push(`⚠️ Câu của bạn chưa xuất hiện từ mục tiêu "${wordObj.word}". Hãy đưa từ này vào câu nhé!`);
    }

    if (wordsInSentence.length >= 7) {
      score += 12;
      notes.push('✅ Độ dài câu tốt, có đủ ngữ cảnh giúp làm rõ nghĩa của từ.');
    } else {
      notes.push('💡 Hãy mở rộng câu thêm mệnh đề phụ (because, although, when, which...) để ngữ cảnh phong phú hơn.');
    }

    if (startsUpper && endsPunct) {
      score += 10;
    } else {
      notes.push('💡 Lưu ý viết hoa chữ cái đầu câu và kết thúc bằng dấu chấm (., !, ?).');
    }

    score = Math.max(15, Math.min(98, score));
    const verdict = score >= 88 ? 'Xuất sắc!' : score >= 75 ? 'Rất tốt!' : score >= 55 ? 'Cần chỉnh nhẹ' : 'Chưa đúng trọng tâm';

    let fixed = cleanSentence.charAt(0).toUpperCase() + cleanSentence.slice(1);
    if (!/[.!?]$/.test(fixed)) fixed += '.';
    const refExample = (wordObj.example || '').trim();
    const improved = (refExample && refExample.toLowerCase() !== fixed.toLowerCase())
      ? refExample
      : `From an academic perspective, ${fixed.charAt(0).toLowerCase()}${fixed.slice(1)}`;

    return {
      score,
      verdict,
      feedback: notes.join(' '),
      improvedSentence: improved,
      vietnameseMeaning: `Gợi ý chuẩn học thuật cho "${wordObj.word}" (${wordObj.meaning}).`
    };
  }

  /**
   * 6. Explain Quiz Mistake
   */
  async function explainQuizMistake(targetWordObj, chosenText) {
    if (isCloudConfigured()) {
      try {
        const sys = 'Giải thích ngắn gọn trong 2 câu tiếng Việt vì sao đáp án đúng phù hợp hơn đáp án người học chọn nhầm.';
        const prompt = `Từ đang hỏi: "${targetWordObj.word}" (${targetWordObj.pos}, nghĩa đúng: "${targetWordObj.meaning}"). Người học chọn nhầm: "${chosenText}".`;
        const reply = await callCloudLLM(sys, prompt, false);
        if (reply) return reply;
      } catch (_) { /* fallback */ }
    }
    return `Từ "${targetWordObj.word}" (${targetWordObj.pos || 'vocab'}) mang nghĩa chính xác là "${targetWordObj.meaning}", khác với lựa chọn "${chosenText}". Mẹo nhớ nhanh: ${targetWordObj.mnemonic || buildSmartMnemonic(targetWordObj.word, targetWordObj.meaning, targetWordObj.pos)}`;
  }

  /**
   * 7. Generate custom examples in a specific tense using user's vocabulary
   */
  async function generateTenseExamplesWithVocab(tenseObj, userWords = []) {
    const sampleWords = (userWords || []).slice(0, 3);
    if (isCloudConfigured()) {
      try {
        const wordList = sampleWords.map(w => `${w.word} (${w.meaning})`).join(', ');
        const sys = `Bạn là giáo viên ngữ pháp tiếng Anh. Hãy đặt 3 câu ví dụ (Khẳng định, Phủ định, Nghi vấn) sử dụng ĐÚNG THÌ "${tenseObj.nameVi} (${tenseObj.nameEn})"` +
          (wordList ? `, kết hợp tự nhiên các từ vựng sau của học viên: ${wordList}` : '') +
          `. Trả về mảng JSON: [{"type": "(+) Khẳng định", "en": "câu tiếng Anh", "vi": "nghĩa tiếng Việt", "note": "giải thích ngắn vì sao chia như vậy"}]`;
        const res = await callCloudLLM(sys, `Tạo 3 câu ví dụ cho thì ${tenseObj.nameVi}`, true);
        if (Array.isArray(res) && res.length > 0) return res;
      } catch (err) {
        console.warn('[VocabAI] Cloud tense examples fallback:', err);
      }
    }

    const w1 = sampleWords[0] || { word: 'resilient', pos: 'adj', meaning: 'kiên cường' };
    const w2 = sampleWords[1] || { word: 'mitigate', pos: 'verb', meaning: 'giảm nhẹ' };
    const templates = {
      present_simple: [
        { type: '(+) Khẳng định', en: `Successful learners regularly review "${w1.word}" and apply "${w2.word}" in academic writing.`, vi: `Người học thành công thường xuyên ôn từ "${w1.word}" và vận dụng "${w2.word}" trong văn viết học thuật.`, note: 'Chủ ngữ số nhiều (learners) + V nguyên mẫu (review, apply); trạng từ tần suất "regularly".' },
        { type: '(-) Phủ định', en: `She doesn't ignore unfamiliar words when she reads academic articles.`, vi: `Cô ấy không bỏ qua các từ mới khi đọc bài báo học thuật.`, note: 'Chủ ngữ ngôi thứ 3 số ít (She) → mượn trợ động từ doesn\'t + V nguyên mẫu.' },
        { type: '(?) Nghi vấn', en: `Do experts often use "${w1.word}" in formal writing?`, vi: `Các chuyên gia có thường dùng từ "${w1.word}" trong văn viết trang trọng không?`, note: 'Câu hỏi Yes/No với chủ ngữ số nhiều → Đảo Do lên đầu câu + S + V-inf.' }
      ],
      present_continuous: [
        { type: '(+) Khẳng định', en: `Look! Our team is currently practicing how to use "${w1.word}" in context.`, vi: `Nhìn kìa! Nhóm chúng tôi đang luyện cách dùng từ "${w1.word}" trong ngữ cảnh.`, note: 'Dấu hiệu "Look!", "currently" → is + V-ing diễn tả việc đang xảy ra.' },
        { type: '(-) Phủ định', en: `They aren't memorizing isolated lists anymore; they are learning with AI.`, vi: `Họ không còn học vẹt danh sách từ rời rạc nữa mà đang học cùng AI.`, note: 'Chủ ngữ số nhiều (They) → aren\'t + V-ing.' },
        { type: '(?) Nghi vấn', en: `Are you preparing for the upcoming English proficiency exam right now?`, vi: `Ngay lúc này bạn đang ôn chuẩn bị cho kỳ thi tiếng Anh sắp tới phải không?`, note: 'Dấu hiệu "right now" → Are + you + V-ing?' }
      ],
      present_perfect: [
        { type: '(+) Khẳng định', en: `I have already mastered "${w1.word}" and "${w2.word}" this week.`, vi: `Tuần này tôi đã nắm vững từ "${w1.word}" và "${w2.word}" rồi.`, note: 'Dấu hiệu "already", "this week" (chưa kết thúc) → have + V3/ed.' },
        { type: '(-) Phủ định', en: `He hasn't completed the mock grammar test yet.`, vi: `Anh ấy vẫn chưa hoàn thành bài thi thử ngữ pháp.`, note: 'Dấu hiệu "yet" cuối câu phủ định → hasn\'t + V3/ed.' },
        { type: '(?) Nghi vấn', en: `Have you ever encountered "${w1.word}" in an IELTS reading passage?`, vi: `Bạn đã từng bắt gặp từ "${w1.word}" trong bài đọc IELTS bao giờ chưa?`, note: 'Hỏi về trải nghiệm tính đến hiện tại ("ever") → Have + S + ever + V3/ed?' }
      ],
      past_simple: [
        { type: '(+) Khẳng định', en: `Yesterday, I uploaded an English article and learned "${w1.word}".`, vi: `Hôm qua, tôi đã tải lên một bài báo tiếng Anh và học được từ "${w1.word}".`, note: 'Dấu hiệu quá khứ xác định "Yesterday" → động từ chia V2/ed (uploaded, learned).' },
        { type: '(-) Phủ định', en: `We didn't notice the time signal word in Question 5 last night.`, vi: `Tối qua chúng tôi đã không để ý từ chỉ dấu hiệu thời gian ở Câu 5.`, note: 'Phủ định Quá khứ đơn ("last night") → didn\'t + V nguyên mẫu (notice).' },
        { type: '(?) Nghi vấn', en: `Did she apply "${w2.word}" accurately in her essay two days ago?`, vi: `Cô ấy có vận dụng chính xác từ "${w2.word}" trong bài luận 2 ngày trước không?`, note: 'Dấu hiệu "two days ago" → Did + S + V nguyên mẫu?' }
      ],
      past_continuous: [
        { type: '(+) Khẳng định', en: `At 8 PM last night, I was reviewing flashcards including "${w1.word}".`, vi: `Lúc 8 giờ tối qua, tôi đang ôn thẻ từ vựng bao gồm từ "${w1.word}".`, note: 'Giờ cụ thể trong quá khứ ("At 8 PM last night") → was + V-ing.' },
        { type: '(-) Phủ định', en: `While she was reading the passage, she wasn't checking the dictionary.`, vi: `Trong khi đang đọc đoạn văn, cô ấy đã không tra từ điển.`, note: 'Mệnh đề với "While" diễn tả hành động kéo dài trong quá khứ → was/wasn\'t + V-ing.' },
        { type: '(?) Nghi vấn', en: `What were you doing when the online mock exam started?`, vi: `Bạn đang làm gì khi bài thi thử trực tuyến bắt đầu?`, note: 'Hành động đang diễn ra (were doing) thì hành động ngắn cắt ngang (started - QKĐ).' }
      ],
      past_perfect: [
        { type: '(+) Khẳng định', en: `By the time the exam began, she had memorized "${w1.word}" thoroughly.`, vi: `Trước lúc kỳ thi bắt đầu, cô ấy đã ghi nhớ kỹ từ "${w1.word}".`, note: '"By the time + S + V2/ed, S + had + V3/ed" → xảy ra trước một mốc quá khứ.' },
        { type: '(-) Phủ định', en: `He failed Question 10 because he hadn't reviewed irregular verbs before.`, vi: `Cậu ấy sai Câu 10 vì trước đó chưa ôn động từ bất quy tắc.`, note: 'Nguyên nhân xảy ra trước kết quả trong quá khứ → hadn\'t + V3/ed.' },
        { type: '(?) Nghi vấn', en: `Had they practiced "${w2.word}" before they took last month's test?`, vi: `Họ đã luyện từ "${w2.word}" trước khi làm bài kiểm tra tháng trước chưa?`, note: 'Hành động trước "before + QKĐ" → Đảo Had lên đầu câu.' }
      ],
      future_simple: [
        { type: '(+) Khẳng định', en: `I think AI technology will transform how students learn "${w1.word}".`, vi: `Tôi nghĩ công nghệ AI sẽ thay đổi cách học sinh học từ "${w1.word}".`, note: 'Dự đoán theo quan điểm cá nhân ("I think") → will + V nguyên mẫu.' },
        { type: '(-) Phủ định', en: `Don't worry, you won't forget "${w2.word}" if you use spaced repetition.`, vi: `Đừng lo, bạn sẽ không quên từ "${w2.word}" nếu dùng lặp lại ngắt quãng.`, note: 'Lời hứa / Câu điều kiện loại 1 → won\'t (will not) + V nguyên mẫu.' },
        { type: '(?) Nghi vấn', en: `Will you help me check the grammar of this sentence tomorrow?`, vi: `Ngày mai bạn sẽ giúp tôi kiểm tra ngữ pháp câu này chứ?`, note: 'Lời nhờ vả / hành động tương lai → Will + S + V nguyên mẫu?' }
      ],
      near_future: [
        { type: '(+) Khẳng định', en: `I have made a study schedule: I am going to review "${w1.word}" tonight.`, vi: `Tôi đã lên lịch học rồi: Tối nay tôi sẽ ôn tập từ "${w1.word}".`, note: 'Kế hoạch đã chuẩn bị từ trước → am/is/are + going to + V nguyên mẫu.' },
        { type: '(-) Phủ định', en: `They aren't going to skip any grammar practice sessions this semester.`, vi: `Học kỳ này họ sẽ không bỏ buổi luyện ngữ pháp nào (đã quyết tâm).`, note: 'Dự định có chủ đích → aren\'t going to + V nguyên mẫu.' },
        { type: '(?) Nghi vấn', en: `Look at her high mock test scores! Is she going to win the scholarship?`, vi: `Nhìn điểm thi thử cao của cô ấy kìa! Có phải cô ấy sắp giành học bổng không?`, note: 'Dự đoán có căn cứ/dấu hiệu rõ rệt ở hiện tại → Is + S + going to + V-inf?' }
      ]
    };
    return templates[tenseObj.id] || templates.present_simple;
  }
  /**
   * 8. Deep AI Grammar Tutor Explanation for Tense / Exam Questions
   */
  async function explainGrammarQuestion(questionPrompt, correctAnswer, userAnswer, baseExplanation) {
    if (isCloudConfigured()) {
      try {
        const sys = 'Bạn là giáo viên luyện thi THPT Quốc Gia & IELTS/TOEIC. Hãy giải thích ngắn gọn trong 3-4 dòng: (1) Dấu hiệu nhận biết trong câu, (2) Công thức thì áp dụng, và (3) Vì sao đáp án người học chọn chưa đúng.';
        const prompt = `Câu hỏi: "${questionPrompt}"\nĐáp án đúng: "${correctAnswer}"\nNgười học chọn/điền: "${userAnswer || '(Bỏ trống)'}"\nGhi chú gốc: "${baseExplanation || ''}"`;
        const reply = await callCloudLLM(sys, prompt, false);
        if (reply) return reply;
      } catch (_) { /* fallback */ }
    }
    const userNote = userAnswer
      ? `Bạn đã chọn/điền "${userAnswer}", chưa khớp với cấu trúc yêu cầu ("${correctAnswer}"). `
      : `Bạn chưa điền đáp án cho câu này (đáp án chuẩn là "${correctAnswer}"). `;
    return `${userNote}${baseExplanation || 'Hãy chú ý trạng từ chỉ thời gian và sự hòa hợp giữa chủ ngữ với động từ trong câu.'}`;
  }

  window.VocabAIEngine = {
    getSettings,
    saveSettings,
    isCloudConfigured,
    getActiveModeLabel,
    testConnection,
    extractVocabFromText,
    enrichWordList,
    generateMnemonic,
    generateContextualStory,
    evaluateUserSentence,
    explainQuizMistake,
    generateTenseExamplesWithVocab,
    explainGrammarQuestion,
    LEXICAL_DB
  };
})();
