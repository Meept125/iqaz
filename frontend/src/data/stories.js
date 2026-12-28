// "Truyện online" - nội dung mẫu để dựng khung tính năng: các topic truyện, mỗi topic có khoảng
// 20 truyện ngắn. Truyện cổ tích dùng lại các tích dân gian Việt Nam quen thuộc và một số truyện
// ngụ ngôn kinh điển (đều thuộc kho tàng chung, được kể lại bằng lời văn riêng, giản lược cho phù
// hợp trẻ nhỏ). Truyện hài và truyện phiêu lưu là nội dung tự viết, có thể thay/thêm truyện thật sau.
//
// Ghi chú: thay vì "Truyện ngôn tình" (thể loại thường dành cho người lớn/thanh thiếu niên),
// dùng "Truyện phiêu lưu" cho phù hợp với các bé nhỏ tuổi hơn của app.

export const STORY_TOPICS = [
  {
    id: 'fairy-tale',
    name: 'Truyện cổ tích',
    icon: '🏰',
    gradient: 'linear-gradient(135deg, #6a5cf2, #9b8ffb)',
    stories: [
      {
        id: 'ft-1',
        title: 'Quả bầu tiên',
        cover: '🎃',
        minutes: 3,
        content: `Ngày xưa, có một cậu bé nghèo sống cùng mẹ trong túp lều nhỏ đầu làng. Một hôm, cậu cứu được một con chim sẻ bị thương rơi từ tổ xuống. Cậu chăm sóc chim sẻ cho đến khi nó khỏe lại rồi thả nó bay đi.

Mùa xuân năm sau, chim sẻ quay lại, thả rơi một hạt bầu trước cửa nhà cậu. Cậu đem hạt gieo xuống đất, chăm bón mỗi ngày. Cây bầu lớn nhanh như thổi, ra một quả to lạ thường.

Khi bổ quả bầu ra, cậu bé và mẹ vô cùng ngạc nhiên: bên trong đầy vàng bạc, châu báu! Từ đó, hai mẹ con sống no đủ, lại còn giúp đỡ những người nghèo khó trong làng.

Có một người hàng xóm tham lam nghe chuyện, cũng bắt một con chim sẻ, cố tình làm nó gãy cánh rồi "cứu" nó để được trả ơn. Nhưng vì lòng tham không thật thà, quả bầu người đó nhận được chỉ toàn rắn rết. Từ đó, dân làng hiểu ra: sống hiền lành, tốt bụng mới nhận được điều tốt lành.`,
      },
      {
        id: 'ft-2',
        title: 'Cây tre trăm đốt',
        cover: '🎋',
        minutes: 4,
        content: `Ngày xưa có một anh nông dân hiền lành, thật thà, đi làm thuê cho một phú ông giàu có. Phú ông hứa nếu anh làm việc chăm chỉ ba năm, sẽ gả con gái cho anh. Anh tin lời, ngày đêm cần mẫn làm lụng.

Ba năm trôi qua, phú ông lại lật lọng, bắt anh phải tìm được "cây tre trăm đốt" thì mới gả con gái. Anh buồn bã vào rừng tìm mãi mà không thấy cây tre nào có trăm đốt như thế.

Giữa lúc tuyệt vọng, một ông Bụt hiện ra, dạy anh câu thần chú "Khắc nhập, khắc nhập" để ghép một trăm đốt tre rời thành một cây liền, và câu "Khắc xuất, khắc xuất" để tách chúng ra khi cần.

Anh mang cây tre trăm đốt về, nhưng phú ông vẫn không muốn giữ lời hứa. Nhờ phép thần kỳ, anh khiến phú ông bị dính chặt vào cây tre, phải xin lỗi và đồng ý gả con gái thật lòng. Từ đó anh nông dân sống hạnh phúc, và mọi người trong vùng đều học được bài học: giữ lời hứa là điều quý giá nhất.`,
      },
      {
        id: 'ft-3',
        title: 'Sự tích Hồ Gươm',
        cover: '⚔️',
        minutes: 4,
        content: `Ngày xưa, khi giặc Minh sang xâm chiếm nước ta, có một người đánh cá tên Lê Thận ba lần kéo lưới đều vớt được một lưỡi gươm lạ. Chàng đem về nhà, không ngờ sau này gia nhập nghĩa quân Lam Sơn do Lê Lợi lãnh đạo.

Một hôm, Lê Lợi ghé qua nhà Lê Thận, thấy lưỡi gươm phát sáng lạ kỳ, trên có khắc hai chữ "Thuận Thiên". Ít lâu sau, khi chạy giặc trong rừng, Lê Lợi lại nhặt được chuôi gươm nạm ngọc trên cành cây. Lưỡi gươm và chuôi gươm ghép vừa khít như một.

Nhờ có gươm thần, nghĩa quân Lam Sơn đánh đâu thắng đó, cuối cùng đuổi được giặc Minh, giành lại độc lập cho đất nước.

Một năm sau, khi vua Lê Lợi dạo thuyền trên hồ, một cụ Rùa Vàng nổi lên, xin lại gươm thần để trả về cho Long Vương. Từ đó, hồ được đổi tên thành Hồ Gươm - Hồ Hoàn Kiếm, để ghi nhớ câu chuyện kỳ diệu ấy.`,
      },
      {
        id: 'ft-4',
        title: 'Sọ Dừa',
        cover: '🥥',
        minutes: 4,
        content: `Ngày xưa, có một người phụ nữ sinh ra một đứa con kỳ lạ: không tay không chân, tròn như quả dừa, mọi người gọi là Sọ Dừa. Dù hình dáng khác thường, Sọ Dừa rất thông minh và chăm chỉ.

Sọ Dừa xin đi chăn bò thuê cho một phú ông. Cậu chăn bò giỏi đến mức đàn bò con nào cũng béo tốt, khiến phú ông rất hài lòng. Ba cô con gái phú ông thay nhau đem cơm cho Sọ Dừa, chỉ có cô út là đối xử dịu dàng, tốt bụng.

Một hôm, cô út tình cờ thấy Sọ Dừa trút bỏ lớp vỏ, biến thành một chàng trai khôi ngô tuấn tú đang thổi sáo chăn bò. Cô đem lòng yêu mến chàng trai thật sự bên trong lớp vỏ sọ dừa.

Sọ Dừa nhờ mẹ sang hỏi cưới, và cô út vui vẻ nhận lời. Sau này, Sọ Dừa đỗ đạt làm quan, còn hai người chị vì ganh tị đã học được bài học rằng lòng tốt và sự chân thành mới là điều đáng quý nhất ở một con người.`,
      },
      {
        id: 'ft-5',
        title: 'Ăn khế trả vàng',
        cover: '🐦',
        minutes: 4,
        content: `Ngày xưa có hai anh em nhà kia, cha mẹ mất sớm để lại một cây khế và một gia tài nhỏ. Người anh tham lam chiếm hết ruộng vườn, chỉ chia cho em một túp lều và cây khế.

Người em hiền lành chăm sóc cây khế rất chu đáo. Đến mùa, khế ra quả trĩu cành. Bỗng một hôm có con chim lạ đến ăn khế. Người em buồn bã nói: "Chim ơi, gia đình tôi chỉ có mỗi cây khế này để sống, chim ăn hết tôi biết lấy gì mà ăn?" Chim đáp: "Ăn một quả, trả một cục vàng, may túi ba gang, mang đi mà đựng."

Người em may túi ba gang theo lời chim, được chim chở đến một hòn đảo đầy vàng bạc châu báu. Nhờ đó, người em trở nên giàu có nhưng vẫn sống giản dị, tốt bụng như xưa.

Người anh nghe chuyện, liền đổi hết gia tài lấy cây khế của em. Nhưng vì lòng tham, anh may túi to đến mười hai gang. Trên đường bay qua biển, túi quá nặng khiến chim đuối sức, và anh nhận ra bài học: lòng tham quá độ sẽ chuốc lấy hậu quả.`,
      },
      {
        id: 'ft-6',
        title: 'Sự tích trầu cau',
        cover: '🌿',
        minutes: 4,
        content: `Ngày xưa có hai anh em sinh đôi giống nhau như tạc, tình cảm rất khăng khít, đi đâu cũng có nhau. Sau này người anh lấy vợ, ba người vẫn sống chan hòa, yêu thương nhau như một gia đình.

Vì một hiểu lầm nho nhỏ trong sinh hoạt hằng ngày, người em áy náy, thương anh chị nên quyết định đi thật xa để nhường không gian cho anh chị được hạnh phúc trọn vẹn.

Người em đi mãi đến bên một dòng suối thì dừng lại, hóa thành một tảng đá vôi trắng đứng lặng yên. Người anh đi tìm em, cũng dừng chân ở đó, hóa thành một cây cau thẳng tắp vươn cao. Người vợ đi tìm chồng, đến nơi cũng hóa thành một dây trầu mềm mại quấn quanh thân cau.

Từ đó, dân gian thấy trầu, cau và vôi luôn quấn quýt bên nhau, liền lấy ba thứ ấy để mời nhau trong những dịp vui, như một lời nhắc về tình nghĩa anh em, vợ chồng bền chặt, không gì chia cắt được.`,
      },
      {
        id: 'ft-7',
        title: 'Bánh chưng bánh giầy',
        cover: '🍙',
        minutes: 4,
        content: `Vào đời Vua Hùng thứ sáu, nhà vua muốn tìm người nối ngôi nên ra lệnh cho các hoàng tử: ai dâng được lễ vật ý nghĩa nhất trong lễ Tiên vương sẽ được truyền ngôi.

Các hoàng tử đua nhau tìm sơn hào hải vị quý hiếm khắp nơi. Riêng hoàng tử thứ mười tám tên Lang Liêu, nhà nghèo, chỉ quen với đồng ruộng, không biết tìm đâu ra của ngon vật lạ.

Một đêm, Lang Liêu nằm mộng thấy vị thần chỉ dạy cách dùng gạo nếp - thứ gần gũi với dân - để làm ra hai loại bánh: một bánh vuông tượng trưng cho đất, gói bằng lá dong, nhân đậu xanh thịt lợn; một bánh tròn tượng trưng cho trời, làm từ gạo nếp giã nhuyễn.

Đến ngày lễ, Lang Liêu dâng lên hai loại bánh giản dị mà đầy ý nghĩa: bánh chưng vuông vắn và bánh giầy tròn trịa. Vua Hùng nếm thử, cảm động trước tấm lòng hiếu thảo và sáng tạo của con, liền truyền ngôi cho Lang Liêu. Từ đó, bánh chưng bánh giầy trở thành món ăn không thể thiếu mỗi dịp Tết đến xuân về của người Việt.`,
      },
      {
        id: 'ft-8',
        title: 'Cóc kiện Trời',
        cover: '🐸',
        minutes: 4,
        content: `Vào một năm nọ, trời hạn hán rất lâu, ruộng đồng nứt nẻ, muông thú không có nước uống. Cóc tức giận quyết định lên tận Thiên Đình để kiện Trời.

Trên đường đi, Cóc gặp Cua, Gấu, Cọp và Ong, ai cũng khổ sở vì hạn hán nên xin đi cùng. Cả đoàn cùng nhau vượt núi băng rừng, tới được cổng trời.

Khi đến nơi, Cóc bảo mọi người nấp sẵn rồi một mình nhảy lên trống lớn ở sân trời gõ thật to. Thiên Đình nhốn nháo, cho quân ra dọa nạt nhưng Cóc và các bạn không hề sợ hãi, cùng nhau đối đáp từng đợt.

Cuối cùng, Trời phải ra tận nơi hỏi chuyện. Cóc bình tĩnh trình bày nỗi khổ của muôn loài dưới trần gian vì thiếu mưa. Trời nghe xong hiểu ra, liền hứa từ nay hễ Cóc nghiến răng kêu là trời sẽ đổ mưa. Từ đó, dân gian có câu "Con cóc là cậu ông Trời", và mỗi khi cóc kêu, người ta lại ngóng trông một cơn mưa mát lành sắp đến.`,
      },
      {
        id: 'ft-9',
        title: 'Sự tích chú Cuội cung trăng',
        cover: '🌙',
        minutes: 3,
        content: `Ngày xưa có chàng tiều phu tên Cuội, một hôm vào rừng đốn củi tình cờ phát hiện một cây đa quý có thể cứu sống người, chỉ cần lấy lá cây giã nát đắp vào vết thương.

Cuội mang cây đa quý về trồng trước sân nhà, dặn vợ tuyệt đối không được tưới nước bẩn vào gốc cây, nếu không cây sẽ bay mất. Nhờ cây thuốc thần kỳ, Cuội cứu sống được rất nhiều người trong làng.

Một hôm Cuội đi vắng, người vợ đãng trí quên lời dặn, đem nước bẩn tưới vào gốc cây đa. Ngay lập tức, cây đa rung chuyển, bật gốc bay lên trời.

Cuội vừa về đến nhà, thấy vậy vội chạy theo ôm chặt lấy rễ cây, mong giữ cây lại. Nhưng cây đa cứ bay mãi lên cao, mang theo cả Cuội lên tít cung trăng. Từ đó, mỗi đêm rằm nhìn lên mặt trăng, người ta lại thấy hình bóng chú Cuội ngồi dưới gốc cây đa, và trẻ em vẫn thường kể nhau nghe câu chuyện thú vị ấy mỗi mùa Trung thu.`,
      },
      {
        id: 'ft-10',
        title: 'Con Rồng cháu Tiên',
        cover: '🐉',
        minutes: 4,
        content: `Ngày xưa, ở vùng đất Lạc Việt có vị thần tên Lạc Long Quân, mình rồng, sức khỏe phi thường, thường giúp dân diệt trừ yêu quái, dạy dân trồng trọt, đánh cá.

Trên núi cao, có nàng Âu Cơ xinh đẹp, thuộc dòng dõi Tiên, thích ngao du khắp chốn để ngắm cảnh đẹp quê hương. Một lần, Lạc Long Quân và Âu Cơ gặp nhau, đem lòng yêu mến rồi kết duyên vợ chồng.

Ít lâu sau, Âu Cơ sinh ra một bọc trăm trứng, nở thành một trăm người con khỏe mạnh, khôi ngô. Vì Lạc Long Quân quen sống dưới nước, Âu Cơ quen sống trên núi, hai người bàn nhau chia con: năm mươi con theo cha xuống biển, năm mươi con theo mẹ lên núi, hẹn khi có việc thì giúp đỡ lẫn nhau, không bao giờ quên nhau.

Người con trưởng theo mẹ được suy tôn làm vua, lấy hiệu Hùng Vương, lập nên nước Văn Lang. Vì vậy, người Việt Nam luôn tự hào gọi nhau là "con Rồng cháu Tiên", cùng chung một cội nguồn.`,
      },
      {
        id: 'ft-11',
        title: 'Chử Đồng Tử',
        cover: '🌾',
        minutes: 4,
        content: `Ngày xưa ở làng Chử Xá có chàng trai tên Chử Đồng Tử, nhà nghèo đến mức hai cha con chỉ có một chiếc khố dùng chung để che thân. Khi cha mất, Chử Đồng Tử nhường lại chiếc khố duy nhất để chôn cha, còn mình sống trần, ban ngày trốn dưới nước, ban đêm mới lên bờ kiếm ăn.

Một hôm, công chúa Tiên Dung - con gái Vua Hùng - đi thuyền dạo chơi, ghé vào bờ sông tắm, tình cờ phát hiện ra Chử Đồng Tử đang trốn trong cát. Cảm động trước hoàn cảnh và tấm lòng hiếu thảo của chàng, công chúa quyết định kết duyên cùng chàng, bất chấp sự ngăn cản của vua cha.

Hai vợ chồng cùng nhau buôn bán, dạy dân trồng dâu nuôi tằm, mở mang ruộng đồng, cuộc sống ngày càng sung túc. Về sau, họ còn được các vị tiên truyền cho phép thuật, giúp đỡ dân lành khắp vùng.

Câu chuyện về Chử Đồng Tử và công chúa Tiên Dung được người dân lưu truyền như một bài học đẹp về lòng hiếu thảo, tình yêu chân thành vượt qua khoảng cách giàu nghèo.`,
      },
      {
        id: 'ft-12',
        title: 'Thạch Sanh',
        cover: '🏹',
        minutes: 5,
        content: `Ngày xưa có chàng trai tên Thạch Sanh, mồ côi cha mẹ từ nhỏ, sống một mình dưới gốc đa, hiền lành và có sức khỏe hơn người. Thạch Sanh kết nghĩa anh em với Lý Thông, một người buôn rượu tham lam, xảo quyệt.

Trong vùng có con chằn tinh hung dữ quấy phá dân làng. Vì sợ hãi, Lý Thông lừa Thạch Sanh đi canh miếu thay mình. Với lòng dũng cảm, Thạch Sanh đã đánh bại chằn tinh, cứu dân làng khỏi nỗi lo sợ bấy lâu. Nhưng Lý Thông lại cướp công, nhận hết công trạng về mình.

Sau đó, Thạch Sanh còn dùng cây đàn thần và lòng nhân hậu để cứu công chúa khỏi đại bàng tinh, cảm hóa được cả quân giặc mười tám nước chỉ bằng tiếng đàn êm dịu và niêu cơm ăn mãi không hết, khiến quân giặc phải nể phục mà rút lui trong hòa bình.

Cuối cùng, sự thật được sáng tỏ, Thạch Sanh được nhà vua gả công chúa và truyền ngôi báu. Câu chuyện nhắc chúng ta rằng lòng dũng cảm, thật thà và nhân hậu luôn được đền đáp xứng đáng.`,
      },
      {
        id: 'ft-13',
        title: 'Sự tích dưa hấu',
        cover: '🍉',
        minutes: 4,
        content: `Mai An Tiêm là một người con nuôi được Vua Hùng rất yêu quý. Vì một lời nói vô tình khiến vua hiểu lầm là kiêu ngạo, An Tiêm cùng vợ con bị đày ra một hòn đảo hoang giữa biển.

Trên đảo không có gì ngoài cát và biển cả mênh mông. An Tiêm không hề nản lòng, ngày ngày cùng vợ con dựng lều, tìm cách sinh sống. Một hôm, có đàn chim lạ bay qua đảo, nhả xuống vài hạt giống đen nhánh.

An Tiêm đem gieo thử trên cát, chăm sóc cẩn thận. Không lâu sau, những dây leo bò ra quả tròn, vỏ xanh, ruột đỏ mọng nước, ăn vào vừa ngọt vừa mát. An Tiêm khắc tên mình lên vỏ quả rồi thả xuống biển, nhờ sóng đưa vào đất liền để mọi người biết gia đình mình vẫn còn sống.

Tin tức đến tai nhà vua, cảm động trước nghị lực phi thường của An Tiêm, vua cho đón cả gia đình trở về, ban thưởng hậu hĩnh. Loại quả kỳ lạ ấy được đặt tên là dưa hấu, và câu chuyện trở thành bài học về sự kiên trì, không bao giờ đầu hàng số phận.`,
      },
      {
        id: 'ft-14',
        title: 'Rùa và Thỏ',
        cover: '🐢',
        minutes: 3,
        content: `Trong khu rừng nọ, Thỏ vốn nổi tiếng chạy nhanh nhất, thường hay chê bai Rùa chậm chạp. Một hôm, Rùa quyết định thách Thỏ một cuộc thi chạy để chứng minh khả năng của mình.

Cuộc đua bắt đầu, Thỏ vọt lên dẫn trước rất xa, nghĩ bụng: "Rùa chậm thế này, mình nghỉ một lát cũng chẳng sao." Thế là Thỏ nằm dưới gốc cây ngủ một giấc ngon lành.

Trong khi đó, Rùa vẫn kiên trì bước từng bước chậm rãi nhưng không hề dừng lại, cứ thế tiến dần về phía đích. Khi Thỏ tỉnh giấc, hoảng hốt chạy hết tốc lực nhưng đã quá muộn - Rùa đã về đích trước rồi!

Cả khu rừng vỗ tay chúc mừng Rùa. Từ đó, ai cũng nhớ đến bài học của Thỏ: sự kiên trì, chăm chỉ luôn quan trọng hơn tài năng mà chủ quan, lơ là.`,
      },
      {
        id: 'ft-15',
        title: 'Cáo và chùm nho',
        cover: '🦊',
        minutes: 3,
        content: `Một buổi trưa hè, Cáo đi dạo trong vườn nho, bụng đói cồn cào. Ngẩng đầu lên, Cáo thấy một chùm nho chín mọng, tím rịm treo lủng lẳng trên giàn cao, trông vô cùng hấp dẫn.

Cáo nhảy lên thật cao để hái nho nhưng không với tới. Cáo thử lại lần hai, lần ba, thậm chí lùi lại lấy đà chạy nhảy thật mạnh, nhưng chùm nho vẫn ở ngoài tầm với.

Sau nhiều lần cố gắng mà không thành công, Cáo mệt nhoài, đành bỏ cuộc. Trước khi bỏ đi, Cáo ngoảnh lại nhìn chùm nho rồi lẩm bẩm: "Chắc chùm nho này còn xanh lắm, chua lè, ăn vào chẳng ngon gì!"

Nói xong, Cáo bước đi mà trong lòng vẫn tiếc nuối. Câu chuyện nhắc chúng ta rằng đôi khi ta hay tự an ủi mình bằng cách chê bai thứ mình không đạt được, thay vì thừa nhận rằng mình cần cố gắng nhiều hơn.`,
      },
      {
        id: 'ft-16',
        title: 'Kiến và Ve sầu',
        cover: '🐜',
        minutes: 3,
        content: `Suốt mùa hè nắng ấm, chị Ve sầu chỉ mải mê ca hát trên cành cây, tận hưởng những ngày tháng vui chơi thoải mái. Trong khi đó, đàn Kiến cần mẫn tha từng hạt thóc, hạt ngô về tổ để dự trữ cho mùa đông sắp tới.

Ve sầu thấy vậy liền cười chê: "Các bạn Kiến sao mà vất vả thế, mùa hè đẹp thế này không tranh thủ vui chơi thì phí lắm!" Đàn Kiến chỉ mỉm cười, tiếp tục công việc của mình mà không đáp lại.

Rồi mùa đông lạnh giá cũng đến, không còn một bông hoa hay ngọn cỏ nào để Ve sầu kiếm ăn. Đói và lạnh, Ve sầu đành gõ cửa nhà Kiến xin chút thức ăn.

Đàn Kiến tốt bụng chia sẻ phần lương thực đã dành dụm được, đồng thời nhẹ nhàng nhắc nhở Ve sầu về bài học chăm chỉ, biết lo xa. Từ đó, Ve sầu hiểu ra rằng cần cù, chuẩn bị trước luôn là điều cần thiết cho tương lai.`,
      },
      {
        id: 'ft-17',
        title: 'Chó Sói và Cừu non',
        cover: '🐑',
        minutes: 3,
        content: `Một buổi sáng, Cừu non ra suối uống nước thì gặp Sói đang đứng ở phía thượng nguồn. Sói muốn ăn thịt Cừu non nên kiếm cớ gây sự: "Ngươi làm nước suối của ta vẩn đục!"

Cừu non sợ hãi nhưng vẫn bình tĩnh đáp lại: "Thưa ông Sói, tôi đứng ở phía dưới dòng nước, làm sao có thể làm vẩn đục nước phía trên chỗ ông đứng được ạ?" Sói cứng họng, liền kiếm cớ khác: "Vậy chắc năm ngoái ngươi đã nói xấu ta!" Cừu non nhẹ nhàng giải thích: "Năm ngoái tôi còn chưa ra đời, làm sao nói xấu ông được."

Ngay lúc đó, có một đàn chó chăn cừu của người nông dân đi tới gần. Sói nhìn thấy, biết mình không thể ăn thịt Cừu non như dự tính, đành lủi thủi bỏ đi nơi khác.

Cừu non thoát nạn nhờ sự bình tĩnh, khôn ngoan của mình, và câu chuyện nhắc chúng ta rằng kẻ xấu luôn tìm cớ để bắt nạt, nhưng sự thông minh, bình tĩnh có thể giúp ta vượt qua khó khăn.`,
      },
      {
        id: 'ft-18',
        title: 'Sư Tử và Chuột nhắt',
        cover: '🦁',
        minutes: 3,
        content: `Một hôm, Sư Tử đang ngủ say dưới bóng cây thì một chú Chuột nhắt tinh nghịch chạy ngang qua, vô tình dẫm lên người Sư Tử làm nó tỉnh giấc. Sư Tử giận dữ túm lấy Chuột nhắt, định nuốt chửng.

Chuột nhắt sợ hãi van xin: "Xin ông tha cho tôi lần này, biết đâu sau này tôi có thể giúp ích được cho ông!" Sư Tử bật cười vì nghĩ một chú chuột bé nhỏ thì làm sao giúp được mình, nhưng vẫn thả Chuột nhắt đi vì thấy nó đáng thương.

Ít lâu sau, Sư Tử không may bị mắc vào lưới của thợ săn, càng vùng vẫy càng bị trói chặt. Nghe tiếng gầm cầu cứu, Chuột nhắt chạy đến, dùng chiếc răng sắc nhọn cắn đứt từng sợi dây lưới, giúp Sư Tử thoát nạn.

Sư Tử vô cùng cảm động và biết ơn người bạn nhỏ bé mà mình từng coi thường. Câu chuyện dạy chúng ta rằng dù nhỏ bé đến đâu, ai cũng có thể giúp ích, và lòng tốt luôn được đền đáp.`,
      },
      {
        id: 'ft-19',
        title: 'Ba chú heo con',
        cover: '🐷',
        minutes: 4,
        content: `Ba chú heo con đến tuổi trưởng thành, quyết định ra ở riêng, mỗi chú tự xây một ngôi nhà cho mình. Chú heo cả lười biếng, xây nhà bằng rơm cho nhanh. Chú heo hai xây nhà bằng cành cây, cũng qua loa cho xong việc. Chỉ có chú heo út chăm chỉ, cần mẫn xây ngôi nhà kiên cố bằng gạch.

Một hôm, Sói Xám đói bụng lần đến nhà rơm của heo cả, chỉ thổi một hơi đã làm sập cả căn nhà. Heo cả hoảng hốt chạy sang nhà heo hai. Sói lại thổi bay luôn căn nhà cành cây, hai chú heo vội vàng chạy đến nhà heo út.

Sói Xám ra sức thổi nhà gạch của heo út nhưng không tài nào làm sập được. Sói tức giận định trèo qua ống khói, nhưng heo út đã nhanh trí đun sẵn một nồi nước sôi bên dưới, khiến Sói hoảng sợ bỏ chạy thục mạng, không dám quay lại nữa.

Từ đó, ba anh em heo con sống yên ổn trong ngôi nhà gạch vững chắc, và ai cũng nhớ mãi bài học: làm việc gì cũng cần chăm chỉ, cẩn thận thì mới bền vững lâu dài.`,
      },
      {
        id: 'ft-20',
        title: 'Con cáo và con quạ',
        cover: '🐦‍⬛',
        minutes: 3,
        content: `Một hôm, Quạ tìm được một miếng phô mai thơm ngon, tha lên cành cây cao định thưởng thức. Cáo đi ngang qua, ngửi thấy mùi thơm liền dừng lại, nghĩ cách để có được miếng phô mai đó.

Cáo đứng dưới gốc cây, cất giọng ngọt ngào: "Chào chị Quạ! Bộ lông chị hôm nay đen mượt quá, chắc chắn giọng hát của chị cũng phải hay tuyệt vời lắm nhỉ?" Quạ vốn thích được khen, nghe vậy vô cùng thích thú, liền cất tiếng hát để chứng minh. Vừa mở miệng, miếng phô mai rơi ngay xuống đất, lọt vào miệng Cáo đang chờ sẵn.

Cáo ngoạm lấy phô mai rồi cười, nhẹ nhàng nói: "Cảm ơn giọng hát của chị nhé!" rồi nhanh chân chạy mất, để lại Quạ đứng tiếc nuối trên cành.

Từ đó, Quạ rút ra bài học quý giá: cần tỉnh táo trước những lời khen ngợi quá mức, vì đôi khi đó chỉ là cách người khác lợi dụng lòng tự ái của mình mà thôi.`,
      },
    ],
  },
  {
    id: 'funny',
    name: 'Truyện hài',
    icon: '😄',
    gradient: 'linear-gradient(135deg, #ffb703, #ff8a75)',
    stories: [
      {
        id: 'f-1',
        title: 'Chú thỏ hay quên',
        cover: '🐰',
        minutes: 2,
        content: `Chú Thỏ Bông nổi tiếng cả khu rừng vì tính hay quên. Một hôm, Thỏ Bông đi chợ mua cà rốt, đi được nửa đường thì quên mất mình đi mua gì, đành quay về nhà hỏi lại.

Về đến nhà, Thỏ Bông lại quên mất là mình vừa đi chợ về, bèn... xách giỏ đi chợ lần nữa! Bạn Sóc đứng ngoài đường thấy vậy, cười phá lên: "Cậu định mua cà rốt cả ngày à?"

Thỏ Bông gãi đầu cười ngượng: "Ơ... hình như tớ vừa đi rồi nhỉ?" Cả khu rừng ai cũng yêu quý Thỏ Bông vì tính hài hước, đáng yêu, dù hơi... đãng trí một chút!

Từ đó, Thỏ Bông nghĩ ra cách hay: viết một mảnh giấy nhỏ "Nhớ mua cà rốt" dán lên tai mỗi lần đi chợ, không quên nữa!`,
      },
      {
        id: 'f-2',
        title: 'Gấu con và tổ ong bận rộn',
        cover: '🐻',
        minutes: 2,
        content: `Gấu con rất thích mật ong, nhưng lần nào trèo cây hái mật cũng bị đàn ong đuổi chạy vòng quanh khu rừng. Một hôm, Gấu con nghĩ ra "kế hoạch thông minh": giả làm bông hoa để ong không nhận ra.

Gấu con đội một chiếc mũ đầy cánh hoa, đứng im re dưới gốc cây. Đàn ong bay ngang qua, tưởng thật, đậu cả lên... mũi Gấu con! Gấu con nhột quá, cười "hắt xì" một cái làm cánh hoa bay tứ tung.

Đàn ong hoảng hốt bay đi, còn Gấu con thì lăn ra cười, quên cả việc đi lấy mật. Từ đó, mỗi lần kể lại chuyện này, cả khu rừng lại được một trận cười no bụng.`,
      },
      {
        id: 'f-3',
        title: 'Vịt Con thi hát karaoke',
        cover: '🦆',
        minutes: 2,
        content: `Trong khu vườn có một cuộc thi hát dành cho các loài chim thú, ai hát hay nhất sẽ được tặng một giỏ táo đỏ. Vịt Con rất thích ca hát, dù giọng hát của cậu chỉ toàn tiếng "cạp cạp" nghe rất... đặc biệt.

Đến lượt mình, Vịt Con tự tin bước lên sân khấu lá chuối, cất giọng hát vang: "Cạp cạp cạp, cạp cạp cạp!" Cả khu vườn im lặng vài giây rồi... phá lên cười vì màn trình diễn có một không hai.

Giám khảo là bác Cú Mèo lắc đầu ngao ngán nhưng cũng phải công nhận Vịt Con hát rất... nhiệt tình. Cuối cùng, Vịt Con được trao giải đặc biệt: "Ca sĩ tự tin nhất khu vườn", vui vẻ ôm giỏ táo về nhà.`,
      },
      {
        id: 'f-4',
        title: 'Chú Gà Trống báo thức nhầm giờ',
        cover: '🐓',
        minutes: 2,
        content: `Gà Trống có nhiệm vụ quan trọng: gáy vang mỗi sáng sớm để đánh thức cả nông trại dậy làm việc. Nhưng có một đêm, Gà Trống mải xem đom đóm bay lượn ngoài sân đến tận nửa đêm mới đi ngủ.

Sáng hôm sau, vì ngủ quên, Gà Trống giật mình tỉnh dậy giữa... buổi trưa nắng chang chang, hoảng hốt tưởng mình ngủ dậy muộn nên vội vàng đứng lên gáy thật to: "Ò ó o!"

Cả nông trại đang nghỉ trưa giật mình tỉnh giấc, ai nấy đều ngơ ngác. Bác Trâu càu nhàu: "Gà Trống ơi, giờ này là giờ nghỉ trưa mà, sao lại gáy?" Gà Trống đỏ mặt xấu hổ, từ đó cẩn thận đi ngủ sớm hơn để sáng nào cũng gáy đúng giờ.`,
      },
      {
        id: 'f-5',
        title: 'Nhím con và chiếc gối bị xì hơi',
        cover: '🦔',
        minutes: 2,
        content: `Nhím con rất thích chiếc gối bơm hơi mới mua, hình con cá heo màu xanh dương xinh xắn. Cậu ôm chiếc gối đi khắp nơi khoe với bạn bè trong khu rừng.

Một hôm, Nhím con leo lên giường, định nằm ôm gối ngủ trưa. Nhưng cậu quên mất mình đang khoác một bộ lông đầy gai nhọn! Vừa nằm xuống, "bụp" một tiếng, chiếc gối xì hơi cái xẹp lép ngay lập tức.

Nhím con ngơ ngác nhìn chiếc gối phẳng lì thì bạn Thỏ chạy vào, thấy cảnh tượng liền cười lăn cười bò: "Cậu quên mất mình là con nhím rồi à?" Từ đó, mỗi lần muốn ôm gối, Nhím con đều nhớ khoác thêm một chiếc áo len dày trước.`,
      },
      {
        id: 'f-6',
        title: 'Khỉ con học làm đầu bếp',
        cover: '🐒',
        minutes: 2,
        content: `Khỉ con mơ ước trở thành đầu bếp giỏi nhất khu rừng. Cậu quyết định tự nấu một nồi súp chuối đãi cả xóm, dù chưa từng nấu ăn lần nào trước đó.

Khỉ con cho tất cả mọi thứ có trong bếp vào nồi: chuối, lá cây, vài viên đá cuội "cho đẹp", thậm chí cả chiếc mũ rơm của mình vì "trông giống rau" theo lời cậu giải thích. Nồi súp sôi sùng sục, bốc lên một mùi... khó tả.

Đến giờ ăn, các bạn nếm thử đều nhăn mặt. Khỉ con buồn xo, nhưng bác Voi già an ủi: "Không sao đâu, ai cũng phải học từ những lần thất bại đầu tiên mà!" Từ đó, Khỉ con chăm chỉ học nấu ăn, và chỉ vài tháng sau, món chuối chiên giòn của cậu đã trở thành món ăn yêu thích của cả khu rừng.`,
      },
      {
        id: 'f-7',
        title: 'Voi con sợ con chuột tí hon',
        cover: '🐘',
        minutes: 2,
        content: `Voi con là loài vật to lớn nhất khu rừng, ai cũng nghĩ chẳng có gì làm Voi con sợ hãi được. Vậy mà có một bí mật nho nhỏ: Voi con cực kỳ sợ... chuột!

Một hôm, khi Voi con đang thong thả gặm cỏ, một chú Chuột nhắt tí hon chạy ngang qua chân. Voi con giật bắn mình, hét toáng lên rồi co giò chạy thục mạng vòng quanh cả bãi cỏ, làm bụi bay mù mịt.

Chuột nhắt đứng sững lại, ngơ ngác không hiểu vì sao con vật to lớn như vậy lại sợ mình đến thế. Sau khi hoàn hồn, Voi con ngượng ngùng giải thích: "Tớ chỉ giật mình thôi..." nhưng chẳng ai tin lời chống chế ấy cả.`,
      },
      {
        id: 'f-8',
        title: 'Rùa con đi giày chạy nhưng bò ngược',
        cover: '🐢',
        minutes: 2,
        content: `Rùa con rất muốn chạy nhanh như các bạn Thỏ, Sóc trong rừng, nên đã xin mẹ mua cho một đôi giày thể thao thật đẹp, có đèn nhấp nháy hai bên.

Ngày đầu tiên đi giày mới, Rùa con hào hứng tập chạy trên bãi cỏ. Nhưng vì mai rùa nặng và bốn chân ngắn, dù cố gắng thế nào Rùa con vẫn chỉ... bò chậm như cũ, chỉ có đôi giày là nhấp nháy sáng lấp lánh, khiến các bạn không nhịn được cười.

Bác Sư Tử già đi qua, nhẹ nhàng nói: "Cháu không cần chạy nhanh như Thỏ, chỉ cần đi vững vàng theo cách của mình là được rồi." Rùa con nghe vậy thấy vui hẳn lên, từ đó tự hào đi đôi giày nhấp nháy của mình.`,
      },
      {
        id: 'f-9',
        title: 'Mèo Mun và cuộn len rối tung',
        cover: '🧶',
        minutes: 2,
        content: `Một buổi chiều, Mèo Mun tìm thấy một cuộn len màu đỏ tươi trong giỏ đan len của bà. Thấy cuộn len tròn xoe, lăn qua lăn lại rất thú vị, Mèo Mun không kìm được liền nhảy vào vờn nghịch.

Mèo Mun vờn qua vờn lại, cuộn mình lăn lộn khắp phòng khách, cuộn len cứ thế bung ra, quấn hết vào chân bàn, chân ghế, rồi quấn luôn cả vào người Mèo Mun không sao gỡ ra được.

Đến khi bà bước vào phòng, thấy cả căn phòng như một mạng nhện khổng lồ màu đỏ, còn Mèo Mun thì bị cuộn tròn giữa đống len như một cục kẹo bông, bà không nhịn được cười, vừa gỡ len vừa trách yêu: "Lần sau nghịch len nhớ gọi bà chơi cùng nhé!"`,
      },
      {
        id: 'f-10',
        title: 'Cún con sủa nhầm cái bóng của mình',
        cover: '🐶',
        minutes: 2,
        content: `Một đêm trăng sáng, Cún con lần đầu tiên ra sân chơi một mình. Ánh trăng chiếu xuống làm bóng của Cún con đổ dài trên mặt đất, đen sì và di chuyển theo mỗi bước đi của cậu.

Cún con quay đầu lại, giật mình thấy một "con vật lạ" đang bám theo sát mình, liền sủa vang: "Gâu gâu! Ai đó?" Nhưng cái bóng vẫn cứ lặng lẽ đi theo, khiến Cún con càng thêm hoảng sợ, chạy vòng quanh sân để "chạy trốn".

Bác Mèo già nằm sưởi nắng trăng gần đó thấy vậy, bèn giải thích: "Đó chỉ là bóng của cháu thôi, do ánh trăng chiếu vào đấy mà." Cún con ngớ người ra rồi phá lên cười vì chính mình đã sợ... cái bóng của bản thân.`,
      },
      {
        id: 'f-11',
        title: 'Ếch con thi nhảy xa với ễnh ương',
        cover: '🐸',
        minutes: 2,
        content: `Ếch con và Ễnh Ương là đôi bạn thân, cả hai đều tự tin mình nhảy giỏi nhất ao sen. Một hôm, hai bạn quyết định tổ chức một cuộc thi nhảy xa để phân định ai giỏi hơn.

Ễnh Ương nhảy trước, "phập" một cái bay xa cả một quãng dài, khiến cả ao trầm trồ khen ngợi. Đến lượt Ếch con, cậu lấy đà thật kỹ, nhắm mắt nhảy hết sức... nhưng lại nhảy nhầm hướng, "tõm" một cái rơi thẳng xuống ao sen!

Cả ao cười ồ lên, còn Ếch con thì ngoi lên khỏi mặt nước, đầu đầy bèo tấm, ngơ ngác hỏi: "Tớ về đích chưa nhỉ?" Ễnh Ương kéo bạn lên bờ, cười vang: "Cậu thua cuộc thi nhảy xa, nhưng lại thắng cuộc thi nhảy... sâu đấy!"`,
      },
      {
        id: 'f-12',
        title: 'Sóc con giấu hạt dẻ quên chỗ',
        cover: '🐿️',
        minutes: 2,
        content: `Vào mùa thu, Sóc con chăm chỉ thu gom thật nhiều hạt dẻ để dự trữ cho mùa đông. Cậu giấu hạt dẻ khắp nơi trong rừng: dưới gốc cây này, trong hốc đá kia, thậm chí cả trên một cành cây cao.

Vấn đề là Sóc con giấu nhiều chỗ quá mà lại không ghi nhớ lại, nên đến mùa đông, khi đói bụng, Sóc con chạy khắp rừng mà chẳng nhớ nổi mình đã giấu hạt dẻ ở đâu, đào bới khắp nơi làm cả khu rừng lỗ chỗ như bãi công trường.

Cuối cùng, nhờ bạn Chim Gõ Kiến bay lượn trên cao quan sát giúp, Sóc con mới tìm lại được hết chỗ hạt dẻ đã giấu. Từ đó, Sóc con rút kinh nghiệm, vẽ hẳn một tấm bản đồ nhỏ để đánh dấu, không còn quên chỗ giấu đồ ăn nữa.`,
      },
      {
        id: 'f-13',
        title: 'Vịt bầu học bơi trên cạn',
        cover: '🦆',
        minutes: 2,
        content: `Vịt Bầu là chú vịt nhút nhát nhất đàn, chưa bao giờ dám xuống nước dù các anh chị em đều bơi lội thành thạo từ nhỏ. Để luyện tập trước, Vịt Bầu nghĩ ra cách "bơi trên cạn": nằm sấp trên bãi cỏ, vẫy đôi chân có màng như đang bơi thật, miệng còn kêu "quạc quạc" ra vẻ rất chuyên nghiệp.

Các anh chị nhìn thấy cảnh Vịt Bầu nằm vẫy chân trên cỏ khô thì không nhịn được cười, có bạn còn tưởng Vịt Bầu bị làm sao nên chạy đến hỏi thăm.

Nhờ những buổi "tập bơi trên cạn" hài hước ấy, Vịt Bầu quen dần với động tác, bớt sợ hãi hơn. Cuối cùng, với sự động viên của cả đàn, Vịt Bầu cũng dũng cảm bước xuống ao, bơi những sải đầu tiên trong niềm vui của tất cả mọi người.`,
      },
      {
        id: 'f-14',
        title: 'Gấu trúc lười và núi lá tre',
        cover: '🐼',
        minutes: 2,
        content: `Gấu Trúc nổi tiếng là loài vật lười biếng nhất khu rừng tre, cả ngày chỉ thích nằm một chỗ ăn lá tre và ngủ. Một hôm, mẹ Gấu Trúc nhờ cậu đi hái lá tre tươi cho cả nhà.

Vì lười di chuyển, Gấu Trúc nảy ra "sáng kiến": thay vì đi hái từng chỗ, cậu nằm lăn một vòng thật to, húc đổ nguyên một khóm tre, tạo thành cả một núi lá tre ngay cạnh chỗ mình nằm, đủ ăn cả tuần mà không cần nhấc chân đi đâu nữa.

Mẹ Gấu Trúc thấy vậy chỉ biết lắc đầu cười: "Con đúng là chăm chỉ theo một cách rất... đặc biệt của riêng con." Từ đó, cả khu rừng đều biết đến biệt danh vui của Gấu Trúc: "chuyên gia lười biếng thông minh".`,
      },
      {
        id: 'f-15',
        title: 'Cua con đi lùi lạc đường',
        cover: '🦀',
        minutes: 2,
        content: `Cua Con muốn tự mình đi đến nhà bà ngoại ở phía bên kia bãi biển để mừng sinh nhật bà. Nhưng vì loài cua vốn chỉ quen đi ngang và đi lùi, nên dù cố gắng thế nào, Cua Con cũng không thể đi thẳng về phía trước được, càng đi càng lạc xa nhà bà ngoại.

May mắn thay, chị Cá Ngựa bơi ngang qua nhìn thấy Cua Con đang loay hoay, liền hỏi thăm và chỉ đường tận tình, còn dặn Cua Con cứ đi lùi nhưng nhớ ngoái đầu nhìn theo hướng chị chỉ.

Nhờ vậy, Cua Con cuối cùng cũng đến được nhà bà ngoại, dù có hơi muộn một chút. Bà ngoại ôm Cua Con cười hiền: "Cháu đi lùi mà vẫn đến nơi, giỏi lắm đó!" khiến Cua Con đỏ mặt hài lòng.`,
      },
      {
        id: 'f-16',
        title: 'Chuột nhắt và pho mát khổng lồ',
        cover: '🧀',
        minutes: 2,
        content: `Chuột Nhắt tình cờ phát hiện một miếng pho mát to gấp chục lần cơ thể mình nằm giữa nhà kho. Cậu vô cùng phấn khích, nghĩ bụng: "Mình sẽ ăn no cả tháng với miếng pho mát này!"

Chuột Nhắt hì hục gặm từng miếng nhỏ, nhưng gặm mãi mà miếng pho mát vẫn to như cũ, vì bụng cậu đã no căng chỉ sau vài miếng. Chuột Nhắt nằm vật ra cạnh miếng pho mát, thở phì phò.

Đúng lúc đó, cả đàn chuột trong xóm đi ngang qua, ngửi thấy mùi thơm liền kéo đến. Chuột Nhắt đành mời cả đàn cùng thưởng thức. Bữa tiệc pho mát hôm đó trở thành ngày hội vui nhất xóm chuột, và Chuột Nhắt nhận ra chia sẻ cùng bạn bè vui hơn nhiều so với giữ khư khư một mình.`,
      },
      {
        id: 'f-17',
        title: 'Dê con thích ăn giấy vẽ tranh',
        cover: '🐐',
        minutes: 2,
        content: `Dê Con nổi tiếng khắp trang trại vì sở thích kỳ lạ: cứ thấy giấy là gặm, dù là giấy báo, giấy vẽ hay cả bài tập của các bạn nhỏ để quên ngoài sân.

Một hôm, bạn Gà Con dày công vẽ một bức tranh thật đẹp về khu vườn để tặng cô giáo, chẳng may để quên trên hàng rào. Dê Con đi ngang qua, ngửi thấy mùi giấy thơm liền... nhai ngấu nghiến mất một nửa bức tranh. Gà Con quay lại thấy vậy, buồn bã chực khóc.

Dê Con áy náy vô cùng, cúi đầu xin lỗi rối rít rồi giúp Gà Con vẽ lại bức tranh mới, dù nét vẽ hơi vụng về nhưng đầy nhiệt tình. Từ đó, Dê Con cũng học được cách kiềm chế sở thích gặm giấy của mình, chỉ ăn cỏ và rau như các bạn dê khác.`,
      },
      {
        id: 'f-18',
        title: 'Ốc sên thi chạy marathon',
        cover: '🐌',
        minutes: 2,
        content: `Khu vườn tổ chức một cuộc thi chạy marathon vòng quanh vườn hoa, ai về đích sẽ được thưởng một chiếc huy chương lá vàng lấp lánh. Ốc Sên cũng hào hứng đăng ký tham gia, dù ai cũng biết tốc độ của mình chậm nhất vườn.

Cuộc đua bắt đầu, các bạn Thỏ, Chuồn Chuồn, Châu Chấu vụt chạy đi rất nhanh, để lại Ốc Sên bò ì ạch phía sau. Nhiều bạn khuyên Ốc Sên nên bỏ cuộc, nhưng Ốc Sên chỉ mỉm cười: "Tớ không thi để thắng, tớ thi để hoàn thành chặng đường của chính mình."

Đến chiều tối, khi các bạn khác đã về đích từ lâu, Ốc Sên cũng chậm rãi bò qua vạch đích trong tiếng vỗ tay của cả khu vườn, ai cũng cảm phục tinh thần kiên trì đáng yêu của chú.`,
      },
      {
        id: 'f-19',
        title: 'Chim cánh cụt học trượt băng',
        cover: '🐧',
        minutes: 2,
        content: `Cánh Cụt Con rất muốn học trượt băng giỏi như bố mẹ. Cậu hào hứng tự tập một mình khi bố mẹ đang bận đi kiếm cá. Vừa bước ra mặt băng, Cánh Cụt Con đã trượt chân ngã "bịch" một cái, lăn tròn như quả bóng, va vào cả một đàn chim cánh cụt khác đang đứng gần đó, khiến cả đàn ngã lăn theo như domino.

Cả đàn nằm chỏng chơ trên băng, ngơ ngác nhìn nhau rồi cùng bật cười vì cảnh tượng hài hước đó. Cánh Cụt Con đỏ mặt xấu hổ, lí nhí xin lỗi từng bạn một.

Bố mẹ trở về, kiên nhẫn hướng dẫn Cánh Cụt Con từng bước một. Sau vài ngày luyện tập chăm chỉ, Cánh Cụt Con đã trượt băng thành thạo, không còn kéo cả đàn ngã theo mình nữa.`,
      },
      {
        id: 'f-20',
        title: 'Heo con và bữa tiệc bùn lầy',
        cover: '🐷',
        minutes: 2,
        content: `Sau một cơn mưa lớn, sân trang trại xuất hiện một vũng bùn to đùng, mềm mại và mát lạnh. Heo Con vô cùng thích thú, liền rủ hết bạn bè trong trang trại đến chơi "tiệc bùn" cùng mình.

Heo Con lăn qua lăn lại trong vũng bùn, người lấm lem từ đầu đến chân, cười khanh khách thích thú. Các bạn Gà Con, Vịt Con ban đầu còn ngần ngại, nhưng thấy vui quá cũng nhảy vào chơi cùng, cả nhóm nghịch bùn đến mức không còn nhận ra ai với ai.

Đến khi bác nông dân ra sân, nhìn thấy cả một "hội nghị bùn lầy" đang náo nhiệt, bác không nhịn được cười rồi lấy vòi nước xịt rửa sạch sẽ cho cả nhóm. Ai nấy đều tiếc nuối buổi tiệc vui vẻ, hẹn nhau lần mưa sau sẽ lại tụ tập chơi tiếp.`,
      },
    ],
  },
  {
    id: 'adventure',
    name: 'Truyện phiêu lưu',
    icon: '🧭',
    gradient: 'linear-gradient(135deg, #16a672, #5fd6a4)',
    stories: [
      {
        id: 'a-1',
        title: 'Hòn đảo bí ẩn',
        cover: '🏝️',
        minutes: 4,
        content: `Ba bạn nhỏ Bin, Sóc và Mèo Mun cùng nhau chèo thuyền giấy tưởng tượng ra "hòn đảo bí ẩn" sau vườn nhà - thực ra là một gò đất nhỏ có bụi cây rậm rạp mà các bạn chưa từng khám phá.

Bin dẫn đầu, tay cầm "bản đồ kho báu" tự vẽ. Sóc mang theo chiếc đèn pin nhỏ. Mèo Mun thì luôn miệng hỏi: "Có kho báu thật không đấy?"

Đi sâu vào bụi cây, cả ba tìm thấy một chiếc hộp gỗ cũ ai đó bỏ quên. Bên trong chỉ có vài viên bi màu và một chiếc còi nhỏ - nhưng với ba bạn nhỏ, đó chính là "kho báu" quý giá nhất, vì các bạn đã cùng nhau khám phá và tìm ra nó.

Từ đó, "hòn đảo bí ẩn" trở thành nơi ba bạn thường ghé chơi mỗi cuối tuần, nghĩ ra không biết bao nhiêu cuộc phiêu lưu mới.`,
      },
      {
        id: 'a-2',
        title: 'Chuyến bay của Chim Nhỏ',
        cover: '🦜',
        minutes: 3,
        content: `Chim Nhỏ chưa bao giờ bay ra khỏi khu vườn quen thuộc. Một ngày nọ, gió lớn cuốn Chim Nhỏ bay lạc đến một cánh đồng hoa hướng dương rộng lớn mà Chim Nhỏ chưa từng thấy.

Ban đầu Chim Nhỏ rất sợ hãi, không biết đường về nhà. Nhưng rồi Chim Nhỏ gặp bác Ong Vàng tốt bụng, chỉ đường bay theo hướng mặt trời lặn để về lại khu vườn.

Trên đường về, Chim Nhỏ còn kết bạn với chị Bướm Xanh, cùng nhau ngắm nhìn cánh đồng hoa rực rỡ từ trên cao. Khi về đến tổ, Chim Nhỏ kể cho cả nhà nghe về chuyến phiêu lưu đầu tiên của mình, và không còn sợ những chuyến bay xa nữa.`,
      },
      {
        id: 'a-3',
        title: 'Kho báu dưới gốc cây đa',
        cover: '🌳',
        minutes: 3,
        content: `Bin nghe ông kể rằng ngày xưa, dưới gốc cây đa cổ thụ đầu làng có chôn giấu một hũ tiền cổ. Cậu rủ Sóc và Mèo Mun cùng nhau đi "khai quật kho báu" vào một buổi chiều cuối tuần.

Ba bạn mang theo xẻng nhựa, xô nhỏ, hào hứng đào bới quanh gốc cây đa to lớn. Đào mãi mà vẫn chưa thấy gì ngoài đất và vài con giun đất ngọ nguậy.

Đúng lúc định bỏ cuộc, xẻng của Sóc chạm phải thứ gì đó cứng cứng. Cả ba hồi hộp đào tiếp, lộ ra... một chiếc hộp thiếc cũ kỹ chứa vài đồng xu nhôm gỉ sét và một lá thư viết tay đã phai màu - hóa ra là "kho báu tuổi thơ" ông của Bin từng chôn giấu khi còn nhỏ.

Ba bạn mang chiếc hộp về khoe ông, được ông kể cho nghe biết bao câu chuyện thú vị thời thơ ấu, khiến buổi chiều hôm đó trở nên đáng nhớ hơn bao giờ hết.`,
      },
      {
        id: 'a-4',
        title: 'Chuyến thám hiểm rừng tre',
        cover: '🎍',
        minutes: 3,
        content: `Sau nhà Sóc có một rặng tre rậm rạp mà chưa bạn nhỏ nào dám vào khám phá, vì nghe đồn có "quái vật bí ẩn" sống bên trong. Một buổi sáng, Sóc, Bin và Mèo Mun quyết định cùng nhau chinh phục khu rừng tre ấy.

Ba bạn mang theo đèn pin, bản đồ tự vẽ và một túi bánh quy để "tiếp sức". Vừa bước vào rừng tre, tiếng lá tre xào xạc trong gió khiến cả ba giật mình nắm chặt tay nhau.

Đi sâu vào trong, các bạn nghe thấy tiếng động lạ phát ra từ một bụi tre rậm. Bin dũng cảm bước lên trước, vén cành tre ra xem - hóa ra chỉ là một chú Nhím nhỏ đang tìm chỗ trú mưa, không hề đáng sợ như lời đồn.

Ba bạn nhẹ nhõm cười phá lên, còn chia sẻ bánh quy cho chú Nhím mới quen. Từ đó, "quái vật bí ẩn" trở thành người bạn nhỏ đáng yêu mà cả nhóm thường ghé thăm mỗi cuối tuần.`,
      },
      {
        id: 'a-5',
        title: 'Bí mật của ngọn hải đăng',
        cover: '🗼',
        minutes: 3,
        content: `Trong chuyến đi biển cùng gia đình, Mèo Mun tò mò về ngọn hải đăng trắng đứng sừng sững trên mỏm đá, nghe nói bên trong có một cầu thang xoắn ốc dẫn lên tận đỉnh.

Được bác gác hải đăng cho phép, Mèo Mun cùng Bin và Sóc háo hức leo hết bậc thang này đến bậc thang khác, vừa đi vừa đếm xem có tất cả bao nhiêu bậc.

Lên đến đỉnh, cả ba không khỏi trầm trồ trước khung cảnh biển cả bao la trải dài trước mắt, những con thuyền nhỏ xíu như đồ chơi, đàn hải âu bay lượn ngay bên cửa sổ.

Bác gác hải đăng kể cho các bạn nghe về công việc canh giữ ánh sáng mỗi đêm để giúp tàu thuyền không bị lạc hướng giữa biển khơi. Cả nhóm lắng nghe say sưa, cảm thấy ngọn hải đăng không chỉ là một tòa tháp cao, mà còn là người bạn thầm lặng bảo vệ những con tàu ngoài khơi xa.`,
      },
      {
        id: 'a-6',
        title: 'Con thuyền giấy vượt sông',
        cover: '⛵',
        minutes: 3,
        content: `Sau một cơn mưa rào, dòng nước nhỏ chảy dọc con hẻm biến thành một "dòng sông" thú vị trong mắt Bin và các bạn. Cả nhóm quyết định gấp những chiếc thuyền giấy để tổ chức một cuộc đua đầy hào hứng.

Bin gấp thuyền màu đỏ, Sóc chọn màu vàng rực rỡ, còn Mèo Mun tỉ mỉ trang trí thuyền của mình bằng vài chiếc lá nhỏ như những lá cờ tí hon.

Ba chiếc thuyền giấy được thả xuống dòng nước cùng lúc, trôi bồng bềnh qua từng khúc quanh, có lúc mắc kẹt vào cành cây rơi, có lúc suýt bị lật vì sóng nước từ bánh xe đạp chạy ngang qua.

Cuối cùng, thuyền của Mèo Mun về đích đầu tiên nhờ những chiếc lá cờ giúp bắt gió tốt hơn. Cả ba reo hò vui sướng, hẹn nhau lần mưa sau sẽ tổ chức một cuộc đua thuyền giấy hoành tráng hơn nữa.`,
      },
      {
        id: 'a-7',
        title: 'Hang động phát sáng',
        cover: '💎',
        minutes: 3,
        content: `Trong chuyến dã ngoại cùng lớp đến vùng núi đá vôi, Bin cùng nhóm bạn được cô giáo dẫn vào tham quan một hang động tự nhiên nổi tiếng với những khối thạch nhũ lấp lánh kỳ lạ.

Vừa bước vào cửa hang, cả nhóm ồ lên thích thú khi thấy ánh đèn pin chiếu vào những khối đá phản chiếu ánh sáng lung linh như hàng ngàn viên kim cương nhỏ xíu gắn trên trần và vách hang.

Cô giáo giải thích rằng những khối thạch nhũ ấy đã hình thành qua hàng ngàn năm, từ những giọt nước nhỏ xuống mang theo khoáng chất, tích tụ dần theo thời gian rất dài mới tạo nên hình dáng kỳ vĩ như vậy.

Bin và các bạn cẩn thận đi theo lối mòn, vừa quan sát vừa lắng nghe tiếng nước nhỏ giọt vang vọng khắp hang động. Chuyến tham quan hôm đó khiến ai nấy đều thấy thiên nhiên thật kỳ diệu và đáng được gìn giữ, bảo vệ.`,
      },
      {
        id: 'a-8',
        title: 'Chuyến du hành lên mặt trăng',
        cover: '🚀',
        minutes: 3,
        content: `Một đêm trăng tròn, Bin nằm trên sân thượng ngắm sao cùng bố, tưởng tượng mình đang ngồi trong một con tàu vũ trụ bay vút lên khỏi mặt đất, xuyên qua từng tầng mây trắng xốp.

Trong trí tưởng tượng của Bin, con tàu lướt qua hàng ngàn vì sao lấp lánh, bay ngang những vành đai đá bụi, rồi hạ cánh nhẹ nhàng xuống bề mặt mặt trăng đầy những hố tròn kỳ lạ. Bin "bước" ra khỏi tàu, nhảy những bước chân nhẹ bẫng vì lực hút yếu, thu thập vài "mẫu đá mặt trăng" chính là những viên sỏi trên sân thượng.

Bố kể cho Bin nghe về các phi hành gia thật sự đã từng đặt chân lên mặt trăng, về những ngôi sao xa xôi mà kính viễn vọng có thể nhìn thấy. Đêm hôm đó, Bin ngủ thiếp đi với ước mơ lớn lên sẽ trở thành một nhà du hành vũ trụ thực thụ.`,
      },
      {
        id: 'a-9',
        title: 'Bản đồ kho báu của ông ngoại',
        cover: '🗺️',
        minutes: 3,
        content: `Trong một buổi dọn dẹp gác mái nhà ông ngoại, Sóc tình cờ tìm thấy một tấm bản đồ cũ kỹ, nét vẽ mờ nhạt nhưng vẫn có thể nhận ra hình dáng khu vườn quen thuộc với vài ký hiệu bí ẩn.

Sóc mang tấm bản đồ khoe với Bin và Mèo Mun, cả ba quyết định theo dấu bản đồ để tìm hiểu bí mật phía sau. Bản đồ dẫn các bạn đi qua giàn hoa giấy, vòng qua giếng nước cũ, đến tận gốc cây ổi già ở góc vườn.

Đào nhẹ lớp đất dưới gốc ổi theo chỉ dẫn, cả nhóm tìm thấy một chiếc hộp gỗ nhỏ chứa vài viên bi ve nhiều màu và một cuốn nhật ký thời thơ ấu của ông ngoại.

Ông ngoại kể lại rằng đó chính là "kho báu" ông từng giấu khi còn là một cậu bé tinh nghịch giống hệt các bạn bây giờ, khiến cả ba càng thêm yêu quý và tò mò về những kỷ niệm đẹp của ông.`,
      },
      {
        id: 'a-10',
        title: 'Lạc vào khu vườn khổng lồ',
        cover: '🌻',
        minutes: 3,
        content: `Trong một lần đi picnic cùng gia đình, Mèo Mun mải chạy theo một chú bướm xinh đẹp mà lạc vào một cánh đồng hoa hướng dương cao vút, những bông hoa to đến mức che khuất cả tầm nhìn xung quanh.

Ban đầu Mèo Mun có chút hoảng sợ vì không nhìn thấy đường về, nhưng rồi cậu bình tĩnh nhớ lại lời bố dặn: đứng yên tại chỗ và gọi to để mọi người tìm thấy.

Trong lúc chờ đợi, Mèo Mun quan sát thấy biết bao điều thú vị: những chú ong cần mẫn hút mật, cánh hoa hướng dương luôn xoay về phía mặt trời, và cả một chú bọ rùa nhỏ đang bò chầm chậm trên thân cây.

Không lâu sau, bố mẹ nghe tiếng gọi đã tìm thấy Mèo Mun. Dù có một chút lo lắng, chuyến "lạc đường" ấy lại trở thành kỷ niệm thú vị mà Mèo Mun nhớ mãi, đầy ắp những điều mới lạ về thiên nhiên.`,
      },
      {
        id: 'a-11',
        title: 'Cuộc phiêu lưu dưới đáy hồ sen',
        cover: '🪷',
        minutes: 3,
        content: `Bin luôn tò mò không biết bên dưới mặt hồ sen trong công viên có những gì. Một hôm, cậu mượn được chiếc kính lặn nhỏ của anh trai, cùng bố ra hồ để "khám phá thế giới dưới nước" trong tầm mắt của mình.

Đeo kính lặn, cúi sát mặt nước, Bin ngạc nhiên thấy cả một thế giới sống động: đàn cá nhỏ tung tăng bơi lội, những chú nòng nọc đen nhánh ngọ nguậy, và rễ sen vươn dài xuống tận đáy bùn.

Bố giải thích cho Bin nghe về vòng đời của hoa sen: từ củ sen dưới bùn, mọc lên lá tròn nổi trên mặt nước, rồi vươn cao thành những bông hoa hồng thắm tỏa hương thơm ngát.

Bin thích thú ghi chép lại những gì quan sát được vào cuốn sổ nhỏ, tự hào gọi đó là "nhật ký nhà thám hiểm dưới nước" của riêng mình, hẹn lần sau sẽ quay lại khám phá thêm nhiều điều thú vị khác.`,
      },
      {
        id: 'a-12',
        title: 'Ngọn núi có mây bay qua',
        cover: '⛰️',
        minutes: 3,
        content: `Trong chuyến leo núi cùng câu lạc bộ thiếu nhi, Sóc háo hức nhất vì đây là lần đầu tiên cậu được leo lên một ngọn núi thật sự, không chỉ là những gò đất nhỏ sau nhà như mọi khi.

Đường leo núi khá dốc và gập ghềnh, có lúc Sóc mệt đến mức muốn bỏ cuộc, nhưng nhờ các bạn trong đoàn động viên, cổ vũ nhau, cả nhóm vẫn kiên trì bước tiếp từng bậc đá một.

Càng lên cao, không khí càng trong lành mát mẻ, đến một đoạn, Sóc ngạc nhiên thấy mình đang đứng giữa lớp mây trắng bồng bềnh, có cảm giác như đưa tay ra là chạm được vào mây vậy.

Khi lên đến đỉnh núi, cả đoàn cùng nhau ngắm nhìn khung cảnh núi non trùng điệp trải dài phía dưới, ai nấy đều vỡ òa hạnh phúc vì đã cùng nhau chinh phục được một hành trình đầy thử thách nhưng vô cùng đáng nhớ.`,
      },
      {
        id: 'a-13',
        title: 'Đoàn thám hiểm tí hon trong vườn rau',
        cover: '🥕',
        minutes: 3,
        content: `Bà ngoại có một khu vườn rau nhỏ sau nhà, nơi Bin và Mèo Mun tự đặt tên là "khu rừng rậm bí ẩn" mỗi khi hai bạn chơi trò thám hiểm. Hôm nay, cả hai quyết định lập một "đoàn thám hiểm tí hon" để khám phá từng luống rau.

Bin đóng vai trưởng đoàn, cầm que gỗ làm "gậy thám hiểm", còn Mèo Mun phụ trách "ghi chép" bằng cách vẽ lại những gì quan sát được. Cả hai chui qua giàn mướp xanh mát như đi qua một đường hầm bí mật, phát hiện ra một chú bọ ngựa đang rình mồi, vài chú ốc sên bò chậm rãi trên lá bắp cải, và một tổ kiến nhỏ đang tíu tít làm việc.

Kết thúc chuyến "thám hiểm", hai bạn mang "báo cáo khoa học" của mình khoe với bà ngoại. Bà cười hiền, khen ngợi và còn kể thêm cho các bạn nghe về đặc điểm của từng loại rau trong vườn, khiến buổi chiều trở nên vô cùng bổ ích.`,
      },
      {
        id: 'a-14',
        title: 'Chiếc diều thần kỳ',
        cover: '🪁',
        minutes: 3,
        content: `Vào một ngày gió lớn, Bin cùng bố ra bãi cỏ rộng để thả chiếc diều hình đại bàng mới mua. Diều bay lên cao dần, cao dần, đến mức Bin phải nheo mắt mới nhìn rõ hình dáng của nó giữa bầu trời xanh thẳm.

Bin tưởng tượng mình đang ngồi trên lưng chiếc diều đại bàng, bay lượn qua những đám mây trắng bồng bềnh, ngắm nhìn cả thành phố nhỏ bé phía dưới với những mái nhà san sát như những viên gạch màu sắc.

Trong trí tưởng tượng ấy, "chiếc diều thần kỳ" đưa Bin bay qua cánh đồng lúa vàng óng, lướt trên dòng sông uốn lượn, thậm chí còn chào tạm biệt một đàn chim đang bay cùng chiều.

Khi cơn gió dịu bớt, Bin cùng bố nhẹ nhàng thu diều lại. Dù chuyến "bay" chỉ diễn ra trong trí tưởng tượng, Bin vẫn cảm thấy vô cùng vui sướng, hứa hẹn sẽ có thêm nhiều chuyến phiêu lưu thú vị cùng chiếc diều đại bàng của mình.`,
      },
      {
        id: 'a-15',
        title: 'Bí ẩn cây cầu gỗ cũ',
        cover: '🌉',
        minutes: 3,
        content: `Ở cuối con đường làng có một cây cầu gỗ cũ bắc ngang con suối nhỏ, phát ra tiếng kẽo kẹt mỗi khi có người đi qua. Nghe các anh chị lớn kể rằng cây cầu đã có từ rất lâu đời, Sóc và Bin quyết định đến tìm hiểu xem điều gì làm nên tiếng kêu bí ẩn ấy.

Hai bạn cẩn thận bước từng bước trên cầu, lắng nghe kỹ tiếng kẽo kẹt phát ra từ đâu. Cúi xuống quan sát kỹ, cả hai phát hiện những tấm ván gỗ đã cũ, có vài chỗ hơi lỏng lẻo khiến chúng cọ vào nhau khi có trọng lượng đè lên.

Không còn cảm thấy sợ hãi như trước, Bin và Sóc còn thích thú nhảy nhẹ vài cái để nghe tiếng kêu vang lên rõ hơn, cười khúc khích như đang chơi một loại nhạc cụ đặc biệt.

Bác trưởng thôn đi ngang qua kể thêm rằng cây cầu đã gắn bó với bao thế hệ trẻ em trong làng, và tiếng kẽo kẹt ấy chính là "âm thanh của thời gian" mà ai lớn lên ở đây cũng đều nhớ mãi.`,
      },
      {
        id: 'a-16',
        title: 'Chuyến đi tìm sao băng',
        cover: '🌠',
        minutes: 3,
        content: `Bố nói với Bin rằng tối nay sẽ có mưa sao băng, một hiện tượng hiếm khi nào xuất hiện. Cả nhà quyết định mang chăn, gối ra bãi cỏ sau vườn, nằm ngửa nhìn lên bầu trời đêm đầy sao để chờ đợi khoảnh khắc đặc biệt ấy.

Bin háo hức đếm từng ngôi sao, thỉnh thoảng lại hỏi bố về tên của các chòm sao lấp lánh trên cao. Thời gian trôi qua chậm rãi trong không khí yên bình, tiếng côn trùng kêu rả rích hòa cùng làn gió mát của đêm hè.

Bỗng nhiên, một vệt sáng dài vụt qua bầu trời, rồi thêm một vệt nữa. Bin reo lên thích thú, vội vàng nhắm mắt ước một điều gì đó theo lời bố dặn khi nhìn thấy sao băng.

Đêm hôm đó, Bin đếm được tất cả bảy ngôi sao băng, ghi lại vào cuốn sổ nhỏ như một chiến tích đáng tự hào - một trong những đêm đẹp nhất mà Bin không bao giờ quên được.`,
      },
      {
        id: 'a-17',
        title: 'Khu rừng có tiếng chim lạ',
        cover: '🐦',
        minutes: 3,
        content: `Trong một chuyến đi cắm trại cùng gia đình, Mèo Mun nghe thấy một âm thanh lạ vọng ra từ sâu trong rừng, không giống tiếng chim nào mà cậu từng nghe qua trước đó, khiến cậu tò mò vô cùng.

Được bố cho phép, Mèo Mun cùng chú kiểm lâm trẻ tuổi lặng lẽ len lỏi qua từng bụi cây, cố gắng không gây ra tiếng động để không làm chú chim lạ giật mình bay đi mất.

Sau một hồi kiên nhẫn tìm kiếm, cả hai phát hiện ra chủ nhân của âm thanh kỳ lạ ấy: một chú chim cu gáy với bộ lông xám nâu, đang đứng trên cành cây cất tiếng gáy vang vọng khắp khu rừng.

Chú kiểm lâm giải thích cho Mèo Mun nghe về đặc điểm và tập tính của loài chim cu gáy, còn dạy cậu cách phân biệt tiếng kêu của một số loài chim quen thuộc khác. Mèo Mun trở về trại với một cuốn sổ đầy ắp những điều mới học được về thế giới loài chim.`,
      },
      {
        id: 'a-18',
        title: 'Đảo hoang giữa hồ nước',
        cover: '🏞️',
        minutes: 3,
        content: `Giữa hồ nước lớn gần nhà ông bà có một hòn đảo nhỏ phủ đầy cây xanh mà Bin luôn mơ ước được đặt chân đến. Nhân dịp về quê nghỉ hè, ông ngoại đồng ý chèo thuyền đưa Bin và Sóc ra thăm hòn đảo bí ẩn ấy.

Thuyền nhẹ nhàng lướt trên mặt hồ phẳng lặng, hai bạn nhỏ háo hức ngắm nhìn hòn đảo ngày càng hiện rõ trước mắt với những tán cây rợp bóng mát và tiếng chim hót líu lo vọng ra.

Đặt chân lên đảo, Bin và Sóc tưởng tượng mình là những nhà thám hiểm thực thụ, cùng nhau đi vòng quanh đảo, phát hiện một tổ chim trên cành thấp, vài bụi dâu dại chín mọng và một bãi đá nhỏ nhìn ra mặt hồ.

Ông ngoại kể rằng hòn đảo này đã tồn tại từ rất lâu, là nơi trú ngụ của nhiều loài chim quý. Chuyến thăm đảo hôm ấy khiến Bin và Sóc càng thêm yêu quý thiên nhiên tươi đẹp nơi miền quê của ông bà.`,
      },
      {
        id: 'a-19',
        title: 'Cuộc đua thuyền lá',
        cover: '🍃',
        minutes: 3,
        content: `Sau giờ học, Bin, Sóc và Mèo Mun thường ra con mương nhỏ cạnh trường để chơi trò thả lá làm thuyền. Hôm nay, ba bạn quyết định tổ chức hẳn một "giải đua thuyền lá" nghiêm túc, có luật lệ hẳn hoi.

Mỗi bạn chọn một chiếc lá ưng ý nhất: Bin chọn lá bàng to bản, Sóc chọn lá tre thon dài, còn Mèo Mun chọn một chiếc lá sen nhỏ tròn trịa. Cả ba đặt thuyền lá xuống dòng nước cùng lúc theo hiệu lệnh "Bắt đầu!"

Dòng nước chảy nhẹ nhàng cuốn ba chiếc lá trôi đi, có lúc va vào đá nhỏ, có lúc xoay tròn vì gặp xoáy nước. Ba bạn chạy dọc theo bờ mương, vừa chạy vừa hò reo cổ vũ cho "thuyền" của mình.

Cuối cùng, chiếc lá sen nhỏ của Mèo Mun về đích trước tiên nhờ dáng tròn trịa lướt nước rất nhanh. Cả ba cùng cười vang, hẹn nhau ngày mai sẽ lại tiếp tục "giải đấu" đầy thú vị này.`,
      },
      {
        id: 'a-20',
        title: 'Kho báu trong thư viện cũ',
        cover: '📚',
        minutes: 3,
        content: `Thư viện trường có một góc sách cũ ít ai ghé đến, nơi Sóc tình cờ phát hiện một cuốn sách bìa da đã sờn cũ, bên trong có những trang bản đồ vẽ tay và câu chuyện về những chuyến thám hiểm xa xưa.

Say mê với cuốn sách, Sóc rủ Bin cùng đọc, cả hai tưởng tượng mình đang cùng những nhà thám hiểm trong sách vượt qua sa mạc nóng bỏng, băng qua khu rừng rậm rạp, chèo thuyền vượt đại dương bao la.

Mỗi ngày sau giờ học, hai bạn lại ghé thư viện, cùng nhau đọc tiếp một chương mới, tự vẽ lại bản đồ hành trình vào một cuốn sổ riêng, tưởng tượng thêm nhiều chi tiết thú vị theo trí tưởng tượng của mình.

Cô thủ thư thấy hai bạn say mê đọc sách liền giới thiệu thêm nhiều cuốn sách phiêu lưu hấp dẫn khác. Từ đó, góc sách cũ ấy trở thành "kho báu" quý giá nhất của Bin và Sóc, mở ra biết bao thế giới kỳ diệu chỉ qua những trang sách.`,
      },
    ],
  },
];
