# إعداد النسخة التلقائية في Google Drive (مرة واحدة)

الكود جاهز في الإصدار 1.5.0، لكنه مخفي حتى يوضع **Web client ID** في `native/native.js` (الثابت `GOOGLE_WEB_CLIENT_ID`).
هذه الخطوات تتم في Google Cloud Console بحساب Google المخصّص للتطبيق (يُفضّل حساب مطوّر Play نفسه).

## 1. المشروع وواجهة Drive
1. افتح https://console.cloud.google.com ← أعلى الصفحة: اختيار مشروع ← **New project** ← الاسم `Saey` ← Create.
2. القائمة ← **APIs & Services** ← **Library** ← ابحث عن **Google Drive API** ← **Enable**.

## 2. شاشة الموافقة (Google Auth Platform)
1. القائمة ← **Google Auth Platform** ← **Get started**:
   - App name: `Saey` · User support email: بريدك · Audience: **External** · Contact email: بريدك ← Create.
2. **Branding**: App home page `https://mte0001.github.io/Saey-app/` · Privacy policy `https://mte0001.github.io/Saey-app/privacy/`. **لا ترفع شعارًا** (رفع الشعار يستلزم مراجعة من Google).
3. **Data Access** ← **Add or remove scopes** ← ألصق `https://www.googleapis.com/auth/drive.appdata` ← Update ← Save. يظهر تحت «non-sensitive scopes».
4. **Audience** ← **Test users** ← أضف بريدك (وأي بريد ستجرّب به). في وضع Testing لا يعمل الدخول إلا لهذه العناوين (حتى 100).
5. قبل المختبرين المدفوعين: **Audience** ← **Publish app**. الصلاحية غير حساسة، فلا يلزم تحقق من Google.

## 3. معرّفات العميل (Clients)
**Clients** ← **Create client** ثلاث مرات:
| النوع | الاسم | الحقول |
|---|---|---|
| **Web application** | `Saey web` | لا شيء آخر. **انسخ Client ID** وأرسله. |
| **Android** | `Saey test APK` | Package: `com.mtinfotech.saey` · SHA-1: `88:AA:F3:D1:7D:4D:57:5B:4D:6A:4B:26:B2:38:B7:C7:54:47:09:70` |
| **Android** | `Saey upload key` | Package: `com.mtinfotech.saey` · SHA-1: `87:E3:89:A2:17:D4:7A:55:C8:D7:89:18:C1:9E:F2:85:10:05:8E:5B` |

لاحقًا، بعد إنشاء التطبيق في Play Console: Test and release ← **App integrity** ← انسخ **SHA-1 of App signing key** ← عميل Android رابع بالحزمة نفسها. هذا ما يجعل الدخول يعمل في النسخة المنزّلة من المتجر.
وiOS بعد حساب Apple: عميل **iOS** بـ Bundle ID `com.mtinfotech.saey`، ثم يُضاف معرّفه ومخطط URL المعكوس في المشروع.

## 4. بعد أن ترسل Web client ID
يُوضع في `native/native.js`، ويُنشر بناء جديد. Web client ID ليس سرًا (يُضمَّن في كل تطبيق يستعمل الدخول بحساب Google)، فلا بأس بوجوده في المستودع العام. لا ترسل أي «Client secret».

## لماذا ثلاثة معرّفات؟
- معرّف **Web** هو ما يذكره التطبيق عند طلب الدخول.
- معرّفات **Android** تُثبت لـ Google أن الطلب صادر من تطبيقنا نحن: Google تقارن اسم الحزمة وبصمة مفتاح التوقيع للتطبيق المثبّت بما سجّلناه. لكل مفتاح توقيع بصمة مختلفة: مفتاح الرابط التجريبي، ومفتاح الرفع، ومفتاح Google الذي يوقّع النسخة النهائية في المتجر.
