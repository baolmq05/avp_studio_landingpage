// ─── useProducts.js ───────────────────────────────────────────────────────────
// Dữ liệu trung tâm cho sản phẩm & album trưng bày của AVP STUDIO.

export const products = [
  {
    id: 1,
    name: 'Hành trình em chọn',
    tagline: 'Tìm mình - Tìm mood',
    description:
      'IDK là chiến dịch truyền thông tuyển sinh BTEC FPT Cần Thơ, được thực hiện bởi AVP Studio, hướng đến học sinh THPT từ 16–18 tuổi tại Cần Thơ và khu vực Đồng bằng sông Cửu Long.\nXuất phát từ những băn khoăn của học sinh trước lựa chọn tương lai, IDK mang đến truyện tranh minh họa Hành trình em chọn, bộ 32 thẻ thông điệp và các hoạt động tương tác, giúp các bạn khám phá bản thân, tìm hiểu năng lực và định hướng nghề nghiệp.\nVới thông điệp “Tìm mình hôm nay, định hướng ngày mai”, IDK mong muốn biến những điều chưa biết thành động lực để mỗi người tự tin bắt đầu hành trình của riêng mình.',
    coverImage: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553729/4_lbjbbs.png',
    titleImage: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553724/Artboard_22_4x_gv6onk.png',
    sections: [
      {
        id: 'concept',
        title: 'Concept',
        layout: 'single',
        images: [
          {
            src: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553721/1_klkmwx.webp',
            alt: 'Hành trình em chọn — Bảng màu và kiểu chữ Concept',
          },
        ],
      },
      {
        id: 'characters',
        title: 'Nhân vật',
        layout: 'two-col',
        images: [
          {
            src: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553721/2_jg6ac5.webp',
            alt: 'Hành trình em chọn — Tạo hình nhân vật học sinh',
          },
          {
            src: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553721/3_uegc4k.webp',
            alt: 'Hành trình em chọn — Tạo hình nhân vật trưởng thành',
          },
        ],
      },
      {
        id: 'comic',
        title: 'Truyện',
        layout: 'split-feature',
        image: {
          src: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553729/4_lbjbbs.png',
          alt: 'Hành trình em chọn — Bìa truyện tranh minh họa',
        },
        content:
          'Hành trình Em Chọn” truyền tải thông điệp rằng mỗi người đều có thể bắt đầu từ sự mơ hồ, thiếu tự tin và chưa hiểu rõ bản thân. Thông qua trải nghiệm, thử thách và sự đồng hành, mỗi người dần khám phá năng lực, sở thích và định hướng tương lai của mình. Thông điệp cốt lõi: Không cần biết trước tất cả câu trả lời, chỉ cần dám bắt đầu khám phá để tìm ra con đường phù hợp với chính mình.',
        details: {
          title: 'Truyện tranh minh họa — Hành trình em chọn',
          description:
            'Ấn phẩm trung tâm của chiến dịch tuyển sinh IDK (BTEC FPT Cần Thơ × AVP Studio), kết hợp nghệ thuật kể chuyện bằng tranh vẽ tay cùng góc nhìn gần gũi với tâm lý học sinh cuối cấp.',
          specs: [
            { label: 'Thể loại', value: 'Truyện tranh minh họa màu' },
            { label: 'Đơn vị thực hiện', value: 'AVP Studio × BTEC FPT Cần Thơ' },
            { label: 'Đối tượng hướng đến', value: 'Học sinh THPT (16–18 tuổi)' },
            { label: 'Thông điệp chính', value: 'Tìm mình hôm nay, định hướng ngày mai' },
          ],
        },
      },
      {
        id: 'cards',
        title: 'Bộ thẻ thông điệp',
        layout: 'split-feature',
        image: {
          src: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553722/5_mmv6ev.png',
          alt: 'Hành trình em chọn — Bộ 32 thẻ thông điệp',
        },
        content:
          'Bộ thẻ thông điệp IDK gồm 32 thẻ với những câu hỏi và thông điệp ngắn gọn, khơi gợi người trẻ suy nghĩ, nhìn nhận bản thân và khám phá những điều mình chưa biết. Bộ thẻ đóng vai trò như một công cụ tương tác, giúp học sinh chia sẻ cảm xúc, nhận diện sở thích, năng lực và từng bước định hình hướng đi tương lai. Thông điệp truyền tải: Không cần phải có sẵn câu trả lời, hãy bắt đầu bằng việc đặt câu hỏi, lắng nghe bản thân và mạnh dạn khám phá.',
        details: {
          title: 'Bộ 32 thẻ thông điệp — Tìm mình, Tìm mood',
          description:
            'Bộ thẻ tương tác đi kèm chiến dịch IDK, khuyến khích học sinh dừng lại lắng nghe cảm xúc cá nhân, rút thẻ ngẫu nhiên và tự ghi lại lời nhắn gửi bản thân.',
          specs: [
            { label: 'Số lượng', value: '32 thẻ thông điệp riêng biệt' },
            { label: 'Điểm nhấn tương tác', value: 'Khung viết tay “Lời gửi từ chính em:”' },
            { label: 'Hệ thống thị giác', value: 'Đồng bộ màu sắc & nhân vật IDK' },
            { label: 'Ứng dụng', value: 'Hoạt động trải nghiệm & quà tặng sự kiện' },
          ],
        },
      },
      {
        id: 'poster',
        title: 'Poster',
        layout: 'stack',
        images: [
          {
            src: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553723/6_irrlq3.png',
            alt: 'Hành trình em chọn — Poster 01',
          },
          {
            src: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553724/7_xnlejd.png',
            alt: 'Hành trình em chọn — Poster 02',
          },
          {
            src: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553726/8_uljwvs.png',
            alt: 'Hành trình em chọn — Poster 03',
          },
          {
            src: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553724/9_rmvyp9.png',
            alt: 'Hành trình em chọn — Poster 04',
          },
        ],
      },
      {
        id: 'gifts',
        title: 'Ấn phẩm tặng quà',
        layout: 'single',
        theme: 'green',
        images: [
          {
            src: '/images/products/product-01/10.png',
            alt: 'Hành trình em chọn — Ấn phẩm tặng quà',
          },
        ],
      },
      {
        id: 'event-items',
        title: 'Ấn phẩm sự kiện',
        layout: 'single',
        theme: 'green',
        images: [
          {
            src: 'https://res.cloudinary.com/dztcimwoe/image/upload/v1796553723/11_woj16i.png',
            alt: 'Hành trình em chọn — Ấn phẩm sự kiện',
          },
        ],
      },
    ],
  },
]
