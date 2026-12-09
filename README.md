# لُبّ | LUB

AI-ClubHub (LUB) مشروع تخرج لإدارة الأندية والمجالس الطلابية في جامعة الإمام محمد بن سعود الإسلامية. يجمع الجهات والفعاليات والمواهب وطلبات العضوية واللجان والمهام والساعات التطوعية بالعربية والإنجليزية.

- الموقع: [lub.community](https://lub.community)
- المستودع: [A-ALOSIME/LUB](https://github.com/A-ALOSIME/LUB)، والفرع المشترك `main`.
- إعداد: أحمد فهد العصيمي وناصر خالد اليمني.

## المتطلبات

- Node.js **22.20 أو أحدث ضمن الإصدار 22** وnpm؛ احتفظ بـ`package-lock.json` لإعادة تثبيت الإصدارات نفسها.
- مشروع Supabase للتطوير يوفر PostgreSQL وAuth وStorage.
- Supabase CLI عند نشر وظائف XLSX.
- خادم RAG مستقل لتشغيل المحادثة. مصدر ذلك الخادم وأوزان النموذج خارج هذا المستودع؛ بيانات صفحات المساعدة موجودة هنا.

## الحصول على الكود

الأوامر التالية لـPowerShell على Windows. استخدم `npm` بدل `npm.cmd` على macOS/Linux.

```powershell
git clone --depth 1 --branch main https://github.com/A-ALOSIME/LUB.git
cd LUB
npm.cmd ci --ignore-scripts
Copy-Item .env.example .env.local
```

النسخ بعمق واحد يجلب المصدر الحالي دون السجل الكامل. يمكن جلب السجل لاحقًا بـ`git fetch --unshallow`.

## إعداد البيئة

املأ القيم في `.env.local`:

| المتغير | الغرض |
| --- | --- |
| `APP_URL` | محليًا `http://127.0.0.1:3000` |
| `NEXT_PUBLIC_SUPABASE_URL` | عنوان مشروع Supabase للتطوير |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | المفتاح العام للمشروع |
| `DATABASE_URL` | اتصال PostgreSQL المباشر أو Session Pooler |
| `IDENTIFIER_ENCRYPTION_KEY` | مفتاح تشفير خاص، 32 بايت بصيغة Base64 |
| `IDENTIFIER_LOOKUP_KEY` | مفتاح خاص مختلف، 32 بايت بصيغة Base64 |
| `RAG_API_URL` / `RAG_API_TOKEN` | إعدادات خادم المحادثة عند توفيره |

لتوليد كل مفتاح على حدة:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

للقاعدة الموجودة استخدم مفاتيحها الأصلية؛ تغييرها يمنع قراءة المعرّفات القديمة أو مطابقتها. ملفات البيئة والأسرار والبيانات الشخصية لا تدخل Git، ولا توضع مفاتيح الخادم تحت أسماء تبدأ بـ`NEXT_PUBLIC_`.

## قاعدة تطوير جديدة

فعّل Supabase Auth وStorage أولًا، ثم شغّل:

```powershell
npm.cmd run db:setup
npm.cmd run db:seed
```

الأمر الأول يثبت العقد الحالي ذي **18 جدولًا** ودواله وصلاحياته داخل معاملة واحدة. يرفض أي مشروع يحتوي مسبقًا على مخطط `lub`. الأمر الثاني اختياري ويضيف جهة ولجنة وفصلًا دراسيًا اصطناعيًا قبل إنشاء الحسابات؛ يرفض قاعدة تحتوي حسابات أو جهات فعلية، ولا ينشئ حسابات أو كلمات مرور.

يمكن نسخ معاملة التثبيت إلى Supabase SQL Editor بدل الاتصال المباشر:

```powershell
npm.cmd run --silent db:sql | Set-Clipboard
```

المصدر الوحيد للعقد هو ملفات `database/` بترتيب `contract-files.ts`. مجلد `drizzle/` محفوظ لاختبارات النظام السابق. التفاصيل في [دليل قاعدة البيانات](docs/database.md).

في Supabase Auth اضبط Site URL وعنوان الرجوع `/auth/callback` لعنوانك المحلي، وفعّل تأكيد البريد ورمز التحقق ذي الستة أرقام. يجب أن يتضمن قالبا **Confirm signup** و**Magic link/OTP** القيمة `{{ .Token }}`؛ راجع [قوالب البريد](config/auth/README.md). جهّز إرسال البريد لعنوان التجربة.

## التشغيل والحسابات

```powershell
npm.cmd run dev
```

افتح [http://127.0.0.1:3000](http://127.0.0.1:3000). سجّل ببريد تتحكم فيه، وأكمل التحقق وبيانات الحساب. الدخول برمز يصل للبريد، دون كلمة مرور مشتركة أو رمز ثابت.

لتهيئة أول مسؤول في مشروع التطوير:

```powershell
npm.cmd run admin:bootstrap -- --email your-verified-email@example.com
```

يتحقق الأمر من البريد المؤكد واكتمال التسجيل، ويرفض إعادة تهيئة قائمة مسؤولي موجودة. إدارة الصلاحيات التالية تتم عبر الواجهة المصرح بها.

لبناء وتشغيل نسخة Node.js:

```powershell
npm.cmd run build
npm.cmd start
```

## المساعد والتصدير

طلبات `/api/chat` تمر إلى `RAG_API_URL` عبر HTTPS عند المسار `/api/v1/nlp/chat/stream/lub` مع رمز خادم لا يقل عن 32 حرفًا. العنوان أصل دون مسار فرعي. يمكن تحديد `RAG_SITE_URL` عند حاجة الخادم إلى أصل مختلف. مفاتيح الخادم لا تصل إلى المتصفح.

بيانات صفحات المساعدة وخريطة الموقع في `src/features/ai/knowledge.json`. خدمة Python القديمة لاسترجاع المصادر أزيلت؛ المحادثة الحالية تستخدم خادم RAG الخارجي، الذي يجهّز وفق تعليماته وإصداراته الخاصة.

مصدر تصدير XLSX في `supabase/functions/export-members` و`export-registrants`. اربط مشروع التطوير بـSupabase CLI، واضبط مفتاح `IDENTIFIER_ENCRYPTION_KEY` نفسه ضمن أسرار الوظائف، ثم انشر:

```powershell
supabase functions deploy export-members-v2
supabase functions deploy export-registrants-v2
```

الأسماء والمسارات معرفة في `supabase/config.toml`. الوظائف تتحقق من الهوية والنطاق قبل قراءة البيانات. ملفات المستخدمين وحساباتهم ومحتويات Storage لا تُنسخ مع الريبو.

## تنظيم المصدر

| المسار | المحتوى |
| --- | --- |
| `src/app` | صفحات Next.js ومسارات API |
| `src/features` | منطق مجالات النظام |
| `src/components` و`src/lib` | المكونات والأدوات المشتركة |
| `src/db` | الاتصال ومعاملات الهوية وتعريفات الأعمدة التي تقرؤها استعلامات Drizzle |
| `database` | العقد الحالي ومثبته والبيانات الاصطناعية |
| `public` | الشعارات والأصول العامة والمراجع |
| `supabase/functions` | وظائف التصدير |
| `tests` و`*.test.ts(x)` | اختبارات النظام الحالي واختبارات الرجوع المعزولة |
| `drizzle` و`tests/fixtures/legacy-schema.ts` | تجهيزات النظام السابق لاختبارات الرجوع فقط |

## التحقق قبل الرفع

```powershell
npm.cmd run check
npm.cmd run build
npm.cmd run build:vinext
npm.cmd audit --audit-level=high
```

يشغّل `check` فحص الأسلوب وTypeScript والاختبارات. اختبارات القاعدة تستخدم PGlite في بيئة معزولة، وليست ترحيلات لقاعدة الموقع. قواعد الجودة والخصوصية في [CONSTRAINTS.md](CONSTRAINTS.md).

GitHub Actions يشغّل الفحوص والبناءين وتدقيق الاعتماديات وبناء Docker. النشر يتم يدويًا. لا تنقل `node_modules` أو `.next` أو `dist` أو `.cloudflare` مع المصدر؛ تتولد من جديد.

## Docker وCloudflare

يتوفر `Dockerfile` وملفا `compose.yaml` و`compose.local.yaml` لتشغيل Node.js داخل حاوية. اضبط `APP_URL` إلى `http://127.0.0.1:3001` عند استخدام ملف Compose المحلي:

```powershell
docker compose --env-file .env.local -f compose.yaml -f compose.local.yaml up --build
```

الموقع المنشور يستخدم vinext/Vite وCloudflare Workers، مع Hyperdrive وKV وDurable Object للتصيير. الإعدادات في `cloudflare.config.ts` تخص موارد LUB الحالية؛ نشر نسخة في حساب آخر يتطلب مواردك وإعدادات Auth والخدمات الخاصة بك.

قبل النشر اجلب آخر `origin/main` واحفظ تعديلاتك واختبرها، ثم نفّذ Commit بالمؤلف البشري المضبوط وPush إلى `origin/main`. من نسخة نظيفة تطابق المصدر المرفوع:

```powershell
npm.cmd run deploy:vinext
```

تحقق بعد النشر من إصدار Worker ومن HTML وملفات JavaScript/CSS الفعلية؛ بيانات الإصدار وحدها لا تثبت تحديث المصيّر. لا تنشر مصدرًا غير محفوظ في Git.
