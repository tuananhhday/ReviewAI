# ReviewAI - User Interaction Specification

Tai lieu nay mo ta cac diem nguoi dung co the bam/nhap/chon trong website ReviewAI va hanh vi ky vong cua tung diem. Muc dich la lam "source of truth" cho manual test, E2E test va de hieu nhanh cach he thong demo dang hoat dong.

Nguon da doc: `README.md`, `AI-INSTRUCTIONS.md`, `src/config/routes.ts`, `src/config/app-nav.ts`, `src/lib/navigation.ts`, `src/components/HtmlPage.tsx`, `src/components/layout/*`, `src/components/ai/*`, va cac file `src/content/*.ts`.

Ghi chu setup: du an chay bang Node.js / Next.js. `requirements.txt` chi mo ta moi truong va lenh chay cho nguoi moi tai repo; dependency thuc te nam trong `package.json` va `package-lock.json`. Dev server dung `npm run dev` / `npm.cmd run dev`, hien chay Next.js Webpack mode de tranh Turbopack panic tren Windows.

## 1. Quy uoc chung

| Nhom tuong tac | Hanh vi ky vong |
| --- | --- |
| Link co `href` bat dau bang `/` | Dieu huong noi bo bang Next router den dung route. Khong reload trang. |
| Chuyen route hoac tai data lau | Hien `KineticDotsLoader` trong luc route segment hoac man hinh data chinh dang tai. Neu qua vai giay, thong diep loading duoc cap nhat de tranh cam giac bi treo. |
| Link `http*` hoac `mailto:` | De trinh duyet xu ly nhu link ngoai. |
| Link `href="#"` | Demo/link placeholder. Khi test khong yeu cau dieu huong; nen dam bao khong gay loi UI. |
| Button co `data-route="/..."` | Dieu huong den route trong `data-route`. |
| Button co `data-action="download-pdf"` | Tao mock PDF va tai file `reviewai-priorities-2024-05.pdf`. |
| Form submit tren `/login` | Dieu huong den `/dashboard`. |
| Form submit tren `/register` | Dieu huong den `/onboarding/connect`. |
| Form submit tren `/onboarding/configure` | Dieu huong den `/onboarding/complete`. |
| Select/filter/search/input demo | Cho phep nguoi dung chon/nhap lieu. Hien tai phan lon chua filter du lieu that; test nen xac nhan control co the thao tac va UI khong loi. |
| Checkbox/radio/toggle demo | Cho phep tick/chon theo hanh vi HTML mac dinh, tru khi co handler rieng. |
| Button khong co `data-route`, khong submit, khong handler React | Demo action. Test ky vong hien tai: click khong crash, khong dieu huong bat ngo. Neu sau nay lam that can cap nhat file nay. |
| Button co icon `sync` trong header | Them animation xoay icon, sau khoang 2 giay hien alert "Du lieu da duoc cap nhat thanh cong!". |

Luu y quan trong: mot so HTML demo co `onclick="..."` nhu `switchTab(...)`, `togglePlatform(...)`. Neu cac ham do khong duoc gan vao `window`, chung co the chua hoat dong trong Next/HtmlPage. Khi viet test, phan nay nen duoc danh dau la "can implement" neu yeu cau san pham la co thay doi UI that.

## 2. Route va navigation chinh

| Vi tri | Nguoi dung bam | Hanh vi ky vong |
| --- | --- | --- |
| Sidebar desktop/mobile | Trang chu | Den `/dashboard`. |
| Sidebar | Danh gia | Den `/reviews`; active cho moi route bat dau bang `/reviews`. |
| Sidebar | Phan tich AI | Den `/ai-analysis`. |
| Sidebar | Tro ly AI | Den `/ai-assistant`. |
| Sidebar | Van de lap lai | Den `/recurring-issues`. |
| Sidebar | Xu huong | Den `/trends`. |
| Sidebar | So sanh doi thu | Den `/competitor`. |
| Sidebar | Uu tien hanh dong | Den `/priorities`. |
| Sidebar | Canh bao | Den `/alerts`; active cho `/alerts/*`. |
| Sidebar | Tich hop | Den `/integrations`. |
| Sidebar | Nguoi dung | Den `/users`; active cho `/users/*`. |
| Sidebar | Bao cao | Den `/reports`; active cho `/reports/*`. |
| Sidebar footer | Cai dat | Den `/settings`. |
| Sidebar footer | Dang xuat | Den `/`. |
| Sidebar logo ReviewAI | ReviewAI | Den `/`; tren mobile dong menu. |
| Sidebar pin/collapse | Ghim/Thu gon menu | Toggle trang thai collapsed. Khi collapsed tren desktop, hover sidebar tam mo rong. |
| Mobile menu | Nut menu | Mo sidebar mobile. |
| Mobile overlay/close | Overlay hoac nut close | Dong sidebar mobile. |
| Header breadcrumb | ReviewAI | Den `/`. |
| Header bell | Thong bao | Den `/alerts`. |
| Header theme button | Giao dien | Toggle giao dien sang/toi, cap nhat icon, ap dung theme cho app shell va luu lua chon vao `localStorage`. |
| Header sync | Sync du lieu | Chay animation sync va hien alert thanh cong sau 2 giay. |
| Not found page | Ve dashboard | Den `/dashboard`. |

## 3. Tro ly AI

| Vi tri | Nguoi dung bam/nhap | Hanh vi ky vong |
| --- | --- | --- |
| Floating AI button | Mo tro ly AI | Mo panel chat o goc phai duoi; nut doi icon thanh close. Khong hien tren route `/ai-assistant`. |
| Floating AI button khi dang mo | Dong tro ly AI | Dong panel chat. |
| Chat panel | Nut dong | Dong panel neu panel co `onClose`. |
| Chat panel day du | Mo rong | Den `/ai-assistant` neu link hien thi trong header panel. |
| Quick prompt | Bam prompt co san | Gui prompt, them message nguoi dung, hien loading trong luc goi `POST /api/chat`; neu backend offline thi route co mock fallback. |
| Cau tra loi AI | Xem metadata | Moi cau tra loi assistant co the hien chu de, do chac chan, bang chung review, review lien quan tu semantic search neu backend co embedding, va link route goi y. |
| Input chat | Nhap cau hoi | Cap nhat noi dung input. Neu input duoi 5 ky tu, hien warning mau cam nhung van cho phep submit. |
| Nut send | Gui | Chi enable khi input khong rong va khong dang typing. Submit request toi `POST /api/chat` qua frontend proxy. |
| Nut Stop | Bam khi AI dang typing | Abort request dang chay bang `AbortController`, dung loading, them message "Da dung phan tich...". |
| Cau tra loi chua chinh xac | Bam link duoi message AI | Mo inline form textarea de ghi ly do. Submit xong message hien badge "Da bao cao". |
| Error bubble AI | Bam Thu lai | Gui lai prompt cuoi cung neu co loi API/backend. |
| Link trong cau tra loi AI | Bam route goi y | Dieu huong den route tuong ung; neu panel dang compact thi dong panel. |
| `/ai-assistant` | Workspace tro ly AI | Hien layout rieng gom lich su chat ben trai, thread chat chinh, composer va panel ngu canh ben phai; khong hien floating widget lap lai. |
| `/ai-assistant` sidebar | Chat moi | Tao conversation local moi, them welcome message, chon conversation moi. |
| `/ai-assistant` sidebar | Tim lich su chat | Loc conversation theo title hoac noi dung message dang luu trong localStorage. |
| `/ai-assistant` sidebar | Chon conversation | Doi thread dang xem sang conversation duoc chon. |
| `/ai-assistant` sidebar | Ghim / doi ten / xoa | Cap nhat conversation local; neu xoa conversation dang active thi chon conversation con lai hoac tao conversation moi. |
| `/ai-assistant` composer | Enter / Shift+Enter | Enter gui cau hoi; Shift+Enter xuong dong trong textarea. |
| `/ai-assistant` context panel | Xem ngu canh | Hien data source, do tin cay, chu de, action link, evidence text va review lien quan neu backend tra semantic evidence. |

## 4. Public va onboarding

| Route | Nguoi dung bam/nhap | Hanh vi ky vong |
| --- | --- | --- |
| `/` landing | Demo / Xem demo san pham / Xem video & giao dien demo | Den `/demo`. |
| `/` landing | Danh cho ai | Den `/danh-cho-ai`. |
| `/` landing | Tich hop | Den `/tich-hop`. |
| `/` landing | Dang nhap | Den `/login`. |
| `/` landing | Dung thu mien phi / Bat dau mien phi 14 ngay | Den `/register`. |
| `/`, `/danh-cho-ai`, `/tich-hop` | Hero CTA chinh | Nut solid dieu huong den `/register` khi co `data-route="/register"`. |
| `/`, `/danh-cho-ai`, `/tich-hop` | Hero CTA phu | Nut outline dieu huong den `/demo`. |
| `/` landing | Bat dau ngay bay gio / Noi chuyen voi chuyen gia | Demo action hien tai; khong dieu huong neu chua co `data-route`. |
| `/` landing | Cac link Tinh nang, footer/social `#` | Placeholder; khong yeu cau dieu huong. |
| `/danh-cho-ai` | Dang nhap / Dung thu mien phi / Xem demo | Den `/login`, `/register`, hoac `/demo` theo nut tuong ung. |
| `/danh-cho-ai` | Link Tich hop | Den `/tich-hop`. |
| `/tich-hop` | Dang nhap / Dung thu mien phi / Xem demo | Den `/login`, `/register`, hoac `/demo` theo nut tuong ung. |
| `/tich-hop` | Xem man hinh tich hop / Xem demo tich hop OTA | Den `/demo`. |
| `/tich-hop` | Link Danh cho ai | Den `/danh-cho-ai`. |
| `/demo` | Xem video demo | Scroll den section video demo tren cung trang. |
| `/demo` | Dang nhap de dung thu dashboard | Den `/login?redirect=/dashboard`; sau login thanh cong redirect ve `/dashboard`. |
| `/demo` | Phan tich thu review cua ban | Den `/register`. |
| `/login` | Tiep tuc voi Google | Den `/login/google`. |
| `/login` | Nut chon ngon ngu VI / EN | Demo control; hien tai chi hien thi lua chon ngon ngu tren UI, chua doi ngon ngu that. |
| `/login` | Icon hien/an mat khau | Toggle input mat khau giua dang an va dang hien. |
| `/login` | Quen mat khau | Den `/forgot-password`. |
| `/login` | Submit form dang nhap | Den `/dashboard`. |
| `/login` | Dang ky | Den `/register`. |
| `/login/google` | Quay lai dang nhap / Dang nhap bang Email | Den `/login`. |
| `/login/google` | Tiep tuc voi Google / chon tai khoan Google | Den `/dashboard` trong demo. |
| `/login/google` | Nut chon ngon ngu VI / EN | Demo control; hien tai chi hien thi lua chon ngon ngu tren UI, chua doi ngon ngu that. |
| `/forgot-password` | Quay lai dang nhap / Dang nhap | Den `/login`. |
| `/forgot-password` | Submit email dat lai mat khau | Den `/forgot-password/sent`. |
| `/forgot-password` | Nut chon ngon ngu VI / EN | Demo control; hien tai chi hien thi lua chon ngon ngu tren UI, chua doi ngon ngu that. |
| `/forgot-password/sent` | Mo lien ket dat lai mat khau | Den `/reset-password` trong demo. |
| `/forgot-password/sent` | Gui lai email | Den `/forgot-password`. |
| `/forgot-password/sent` | Quay lai dang nhap | Den `/login`. |
| `/reset-password` | Hien/an mat khau moi | Toggle input mat khau giua dang an va dang hien. |
| `/reset-password` | Submit cap nhat mat khau | Den `/login` trong demo. |
| `/reset-password` | Quay lai dang nhap | Den `/login`. |
| `/register` | Hien/an mat khau | Toggle input mat khau giua dang an va dang hien. |
| `/register` | Submit form dang ky | Den `/onboarding/connect`. |
| `/onboarding/connect` | Ket noi Booking/TripAdvisor/Google | Toggle trang thai card giua `Chua ket noi` va `Da ket noi`; co the tiep tuc den `/onboarding/configure`. |
| `/onboarding/connect` | Vo hieu hoa | Demo action; khong ket noi. |
| `/onboarding/connect` | Quay lai | Den `/register`. |
| `/onboarding/connect` | Tiep tuc | Den `/onboarding/configure`. |
| `/onboarding/configure` | Chon ngon ngu, mui gio, checkbox cau hinh | Cho phep chon theo HTML. |
| `/onboarding/configure` | Submit form/Tiep tuc | Den `/onboarding/complete`. |
| `/onboarding/configure` | Lien he chuyen gia ReviewAI | Den `/`. |
| `/onboarding/complete` | Bat dau su dung Dashboard | Den `/dashboard`. |

## 5. App pages

### `/dashboard`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Select thoi gian, nen tang, ngon ngu | Thay doi gia tri select; hien tai chua filter du lieu that. |
| Bieu do diem theo thoi gian | Tooltip hien diem da lam tron 1 chu so thap phan; khi chon 30/90 ngay, nhan ngay duoc gian cach de khong chong len nhau. |
| Bang chung phia sau insight AI | Hien cac insight kem confidence va 2 review goc dai dien. Link `Mo ngu canh` den route lien quan. |
| Chi tiet | Demo action; khong dieu huong. |
| Xem tat ca cac van de | Theo text route resolver co the den `/dashboard` neu match "tiep tuc"; hien tai nen xem la demo action khong route ro rang. |
| Footer links `#` | Placeholder. |

### `/reviews`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Search "Tim kiem trong review..." | Cho phep nhap text; hien tai chua filter that. |
| Select nen tang/khia canh/cam xuc/ngon ngu/thoi gian/trang thai/sap xep | Cho phep chon; hien tai chua filter/sort that. |
| Queue review can duyet | Review sap xep theo rui ro/confidence; moi item co badge `AI chac chan` va trang thai `Cho duyet`/`Da duyet`/`Tu dong`. |
| Duyet queue tung review | Doi trang thai item sang `Da duyet`. |
| Duyet 5 item dau | Bulk approve 5 item dang uu tien dau queue. |
| Xem them | Demo expand text; hien tai khong co handler rieng. |
| Xem chi tiet | Demo action. |
| Danh dau da xu ly | Ky vong san pham: doi trang thai review; hien tai demo action. |
| Goi y phan hoi AI | Den `/reviews/reply`. |
| Xem ban dich | Ky vong san pham: toggle ban dich; hien tai demo action. |
| Pagination | Demo action; click khong doi page that. |

### `/reviews/import`

Component: `src/components/import/ReviewImportWizard.tsx`. Wizard 3 buoc: Chon nguon -> Preview -> Tao batch.

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Quay lai review | Den `/reviews`. |
| Chon file (input type file) | Cap nhat ten file theo file user chon va chuyen sang buoc Preview. |
| Dung file demo | Set file demo JSON va chuyen sang buoc Preview. |
| Xem preview | Chuyen sang buoc Preview (hien 5 dong dau review_records sau mapping). |
| Xac nhan import va chay AI | Chi enable tu buoc Preview tro di; POST `{ format, content, runPipeline: true }` toi `/api/reviews/import`. Thanh cong hien `importBatchId`, `totalRows`, `importedCount`, `failedCount`, `x-data-source`, mode pipeline FastAPI/fallback va tom tat cac buoc pipeline. |
| Import loi | Backend validation/request loi | Hien error card khi proxy tra loi loi. Hien tai backend offline/unconfigured co the fallback mock; truoc production can harden de validation loi khong thanh mock success. |
| Xem review moi | Sau khi tao batch | Den `/reviews`. |
| Xem issue clusters | Sau khi tao batch, den `/recurring-issues`. |

### `/reviews/reply`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Breadcrumb/link Danh gia | Den `/reviews`. |
| Chon review nguon | Doi review dang soan phan hoi, reset ve buoc Soan nhap va tao lai draft theo review moi. |
| Select tone, ngon ngu | Doi cach viet/ngon ngu va tao lai draft AI theo lua chon. |
| Tao lai / Ngan gon hon / Chi tiet hon | Cap nhat noi dung textarea draft, reset ve buoc Soan nhap neu dang preview. |
| Sua textarea draft | Cho phep user chinh noi dung truoc khi gui. |
| Copy | Copy noi dung draft hien tai vao clipboard neu browser ho tro. |
| Luu nhap | Doi label thanh `Da luu nhap`, khong dieu huong. |
| Xem preview | Chuyen sang buoc Xem truoc & duyet, hien preview noi dung se gui len platform. Disable neu draft rong. |
| Checkbox xac nhan preview | Bat/tat phe duyet noi dung. Nut gui mock chi enable sau khi checkbox duoc tick. |
| Sua tiep | Quay lai buoc Soan nhap va bo tick phe duyet. |
| Gui phan hoi mock | Chi gui khi da tick xac nhan. Chuyen sang buoc Gui mock va hien badge `Da gui mock`. Khong goi API that. |
| Ve danh sach review | Sau khi gui mock, den `/reviews`. |

### `/ai-analysis`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Chay pipeline AI | POST `/api/analysis/run`; neu backend/FastAPI san sang thi cap nhat job, model runs, mode FastAPI/fallback va danh sach buoc pipeline. Neu loi, hien canh bao de kiem tra backend/FastAPI. |
| Dau vet xu ly AI | Tu dong GET `/api/analysis`; hien trang thai job, so lan chay model, phien ban mau lenh va `x-data-source`. Khi backend chua san sang thi hien du lieu mau. |
| Tab Tong quan/Theo khia canh/Theo nen tang/Theo thoi gian | Ky vong san pham: chuyen tab noi dung. Hien tai HTML dung `onclick=switchTab`; can implement neu chua co global handler. |
| Evidence cho insight AI | Mo details de xem ly do phan loai, confidence va review goc dai dien cho tung khia canh. |
| Xem chi tiet | Demo action. |
| Xuat bao cao AI | Ky vong san pham: tao/xuat bao cao; hien tai demo action. |

### `/recurring-issues`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Xuat bao cao | Ky vong san pham: xuat file/report; hien tai demo action. |
| AI Re-scan | Ky vong san pham: quet lai van de; hien tai demo action. |
| Select khia canh/muc do/trang thai | Cho phep chon bo loc; hien tai chua filter that. |
| Ap dung bo loc | Ky vong san pham: ap dung filter; hien tai demo action. |
| Queue cum van de | Cum van de sap xep theo tan suat, impact, severity va confidence. Moi item co badge trang thai duyet. |
| Duyet cum van de / Duyet 2 cum dau | Doi trang thai cum sang `Da duyet`, khong goi API that. |
| More menu | Ky vong san pham: mo menu hanh dong; hien tai demo action. |
| Danh dau dang xu ly | Ky vong san pham: doi trang thai issue; hien tai demo action. |
| Xem chi tiet / Xem tien do / Da luu tru | Demo action neu chua co route/handler. |

### `/priorities`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Xuat bao cao PDF | Den `/reports/export-pdf`. |
| Select muc do | Cho phep chon; hien tai chua filter that. |
| Queue hanh dong can duyet | Danh sach hanh dong sap xep theo impact + urgency, co badge status va confidence AI. |
| Duyet 2 hanh dong dau | Chuyen cac action moi trong top queue sang `Dang xu ly`. |
| Play/schedule action buttons | Ky vong san pham: bat dau/len lich hanh dong; hien tai demo action. |
| Xem tat ca hanh dong (24) | Demo action. |

### `/trends`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Export Data | Ky vong san pham: xuat du lieu; hien tai demo action. |
| Rating/Sentiment/Volume | Ky vong san pham: doi metric tren bieu do; hien tai demo action. |
| Bieu do xu huong | Tooltip format diem/phan tram gon; nhan moc thoi gian duoc gian cach khi co nhieu diem du lieu. |

### `/competitor`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| 30 ngay qua / 90 ngay / 1 nam | Ky vong san pham: doi khoang thoi gian so sanh; hien tai demo action. |
| Nen tang filter | Ky vong san pham: mo/chon filter nen tang; hien tai demo action. |
| Close chip | Ky vong san pham: xoa chip/doi thu/filter; hien tai demo action. |
| Them doi thu | Ky vong san pham: mo flow them competitor; hien tai demo action. |
| Xuat bao cao | Ky vong san pham: xuat bao cao doi thu; hien tai demo action. |

### `/alerts`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Cai dat thong bao | Den `/settings`. |
| Danh dau tat ca da doc | Ky vong san pham: cap nhat tat ca alert thanh da doc; hien tai demo action. |
| Select muc do/loai/trang thai | Cho phep chon bo loc; hien tai chua filter that. |
| Queue canh bao can duyet | Alert sap xep theo SLA, severity va confidence; moi alert co badge `AI chac chan`. |
| Duyet 2 canh bao dau | Chuyen 2 alert dau queue sang `Da xu ly`. |
| Phan hoi ngay | Den `/reviews/reply`. |
| Xem review | Den `/reviews`. |
| Chi tiet | Den `/recurring-issues`. |
| Tao hanh dong | Den `/priorities`. |
| So sanh | Den `/competitor`. |
| Ket noi lai | Den `/integrations`. |

### `/integrations`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Card nguon du lieu | Bam vao bat ky vung noi dung nao cua card se chon nguon do, doi vien/nen xanh va cap nhat panel chi tiet ket noi. |
| Dong bo ngay | Ky vong san pham: chay sync cho integration; hien tai demo action. |
| Nut trong card nguon du lieu | Ngat ket noi/Ket noi lai/Dong bo ngay chay dung action rieng, khong lam doi selected ngoai y muon. |
| Settings icon | Ky vong san pham: mo cau hinh integration; hien tai demo action. |
| Ket noi lai | Theo route resolver/global text co the den `/integrations`; san pham nen mo lai flow ket noi. |
| Help icon | Ky vong san pham: mo tro giup; hien tai demo action. |
| Xem tat ca lich su | Den `/integrations` hoac giu tai trang hien tai. |

### `/users`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Them nguoi dung | Ky vong route `/users/new` theo icon `person_add`; neu test thay khong dieu huong thi can them `data-route="/users/new"`. |
| Select vai tro/trang thai | Cho phep chon filter; hien tai chua filter that. |
| Nut ba cham tung nguoi dung | Mo dropdown hanh dong gom Xem quyen, Sua nguoi dung, Khoa/Mo khoa tai khoan, Gui lai loi moi. Chon hanh dong hien feedback demo va dong menu. |
| Xoa loc | Ky vong san pham: reset filters; hien tai demo action. |
| Phan quyen vai tro | Hien modal `permission-modal` bang inline onclick neu ham/DOM co san. Can test thuc te. |
| File download | Ky vong san pham: xuat danh sach user; hien tai demo action. |
| Edit/Delete user | Ky vong san pham: mo form sua/xac nhan xoa; hien tai demo action. |
| Gui lai loi moi | Ky vong san pham: resend invitation; hien tai demo action. |
| Cancel Invitation | Ky vong san pham: huy loi moi; hien tai demo action. |
| Pagination | Demo action. |
| Chi tiet quyen han | Placeholder `#`. |

### `/users/new`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Close/Huy | Ky vong san pham: quay lai `/users`; hien tai chua co route ro rang. |
| Nhap ten/email | Cho phep nhap lieu. |
| Radio role admin/manager/editor/viewer | Chon 1 vai tro. |
| Gui loi moi | Ky vong san pham: tao invitation va quay lai/list success; hien tai demo action. |

### `/settings`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Chinh sua | Ky vong san pham: enable/edit thong tin profile; hien tai demo action. |
| Thay doi mat khau | Ky vong san pham: mo form doi mat khau; hien tai demo action. |
| Nang cap goi Enterprise / Quan ly thanh toan | Ky vong san pham: mo billing/upgrade; hien tai demo action. |
| Input ten khach san, select timezone/currency/language | Cho phep sua/chon gia tri. |
| Luu thay doi | Ky vong san pham: luu cau hinh profile; hien tai demo action. |
| Ngon ngu phan tich, checkbox ngon ngu, che do hien thi | Cho phep chon. |
| Toggle tu dong dich/thong bao | Cho phep bat/tat theo HTML checkbox. |
| Luu cai dat ngon ngu | Ky vong san pham: luu language settings; hien tai demo action. |
| Xem trung tam canh bao | Den `/alerts`. |
| Dang xuat | Ky vong san pham: logout ve `/`; hien tai demo action trong content, sidebar logout da ve `/`. |
| Them nguon moi / more menu / Sua loi | Ky vong san pham: quan ly data source; hien tai demo action. |
| Vo hieu hoa tai khoan | Ky vong san pham: mo xac nhan nguy hiem; hien tai demo action. |

## 6. Reports

### `/reports`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Tao bao cao moi | Ky vong san pham: mo flow tao report; hien tai demo action. |
| Search ten bao cao | Cho phep nhap text; hien tai chua filter that. |
| Select loai bao cao/thoi gian | Cho phep chon; hien tai chua filter that. |
| Calendar | Ky vong san pham: mo date picker; hien tai demo action. |
| Card bao cao | Bam vao bat ky vung noi dung nao cua card se chon bao cao do, doi vien/nen xanh va cap nhat ban xem nhanh ben phai. |
| Xem chi tiet | Den `/reports/detail` bang link trong card, khong lam selected sai truoc khi dieu huong. |
| Tai ve | Tai file bao cao demo cho card do, khong lam selected sai. |
| Chia se | Ky vong san pham: mo share dialog; hien tai demo action. |
| Huy | Ky vong san pham: huy report dang xu ly; hien tai demo action. |
| Pagination | Demo action. |

### `/reports/detail`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| View All Opportunities | Ky vong san pham: hien tat ca opportunity; hien tai demo action. |
| All Sources / Impact | Ky vong san pham: filter/sort; hien tai demo action. |
| Analyze | Ky vong san pham: chay AI analysis cho item; hien tai demo action. |
| Pagination | Demo action. |

### `/reports/bulk-export`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Xuat hang loat | Ky vong san pham: bat che do bulk export; hien tai demo action. |
| Tao bao cao moi | Demo action. |
| Search/select/date | Cho phep thao tac control; hien tai chua filter that. |
| Tai xuong ngay | Ky vong san pham: download cac report da chon; hien tai demo action. |
| Checkbox tung dong/select all | Tick chon bao cao. |
| Xem chi tiet/Tai ve/Chia se/Huy | Demo action tru khi nut co route trong tuong lai. |
| Pagination | Demo action. |

### `/reports/bulk-delete`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Xuat hang loat | Ky vong san pham: chuyen sang bulk export; hien tai demo action. |
| Xoa muc da chon | Ky vong san pham: den/xac nhan xoa tai `/reports/confirm-delete`; hien tai chua co route ro rang. |
| Checkbox tung dong/select all | Tick chon bao cao. |
| Cac filter/search/date/action row/pagination | Nhu `/reports/bulk-export`. |

### `/reports/confirm-delete`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Xoa muc da chon | Ky vong san pham: xac nhan xoa va den `/reports/delete-success`; hien tai chua co route ro rang. |
| Cac filter/search/date/action row/pagination | Nhu trang reports list demo. |

### `/reports/delete-success`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Close success banner | Ky vong san pham: an banner; hien tai demo action. |
| Cac filter/search/date/action row/pagination | Nhu trang reports list demo. |

### `/reports/export-pdf`

| Tuong tac | Hanh vi ky vong |
| --- | --- |
| Link Uu tien hanh dong | Den `/priorities`. |
| Tai PDF | Tai mock PDF `reviewai-priorities-2024-05.pdf`. |
| Select loai report/thoi gian/ngon ngu | Cho phep chon tuy chon export. |
| Checkbox tuy chon noi dung | Cho phep tick/bo tick. |
| Cap nhat & tai xuong | Tai mock PDF `reviewai-priorities-2024-05.pdf`. |

## 7. Cac diem can uu tien khi viet test tu dong

1. Navigation co route that: landing/public marketing nav (`/danh-cho-ai`, `/tich-hop`, `/demo`), auth buttons, dashboard redirect sau login, sidebar, header alerts/sync, onboarding flow, alerts action buttons, reviews -> reply, reports -> export-pdf, export PDF download.
2. Chat AI: open/close, quick prompt, submit input, link goi y.
3. Form submit: login, register, onboarding configure.
4. Demo controls: search/select/checkbox/radio khong crash va giu duoc gia tri sau thao tac.
5. Gap can implement neu muon test san pham that: tab `ai-analysis`, connect platform trong onboarding, modal permissions users, reports detail/delete flow, user add cancel/send invite, cac action "save/mark/expand/share".
