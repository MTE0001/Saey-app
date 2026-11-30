#!/usr/bin/env python3
"""
قارئ تقارير الاستخدام في «سعي».

مصدران للتقارير، ويمكن خلطهما في المجلد نفسه:
1. الإرسال التلقائي (نسخة أندرويد/iOS): افتح جدول «Saey usage» ← File ← Download ← CSV، وضع الملف في المجلد.
2. اليدوي: الملف ← تقرير الاستخدام ← «حفظ التقرير» أو «نسخ» (ملفات .json، أو .txt فيها النص المنسوخ).

ثم شغّل:

    python3 saey_usage.py <مجلد_التقارير>

النتيجة: جدول العودة لكل مختبر، وجدول الميزات (من استعملها وكم مرة)، والميزات التي لم يستعملها أحد.
ويكتب أيضًا ملفين بجانب التقارير: usage-testers.csv و usage-features.csv (يُفتحان في Excel).
لا يحتاج أي مكتبة إضافية.
"""
import csv, glob, json, os, sys

# الميزات المتوقعة، بأسماء مفهومة. أي مفتاح آخر يظهر في التقارير يُعرض باسمه كما هو.
FEATURES = {
    'log:inc': 'تسجيل بزر +',
    'log:item': 'تسجيل بالضغط على بند',
    'log:prayer': 'تسجيل صلاة',
    'open:num': 'إدخال رقم',
    'open:note': 'ملاحظة على بند',
    'open:money': 'تسجيل المصروف',
    'track:open': 'فتح مسار من الزهرة',
    'fun:harvest': 'حصاد اليوم (مركز الزهرة)',
    'fun:openOk': 'إخفاء بطاقة الافتتاح',
    'fun:chal': 'تحدي اليوم',
    'act:streakInfo': 'تفاصيل السلسلة',
    'act:levelInfo': 'تفاصيل المستوى',
    'open:rem': 'الجرس (التذكيرات)',
    'tab:todo': 'صفحة المهام',
    'fun:tdNew': 'مهمة جديدة',
    'fun:tdSaveNext': 'حفظ وإضافة أخرى',
    'task:done': 'شطب مهمة',
    'fun:tdNote': 'ملاحظة على مهمة',
    'fun:tdOpen': 'تعديل مهمة',
    'fun:tdPrev': 'المهام: يوم سابق',
    'fun:tdNext': 'المهام: يوم قادم',
    'fun:tdF': 'فلتر تصنيف المهام',
    'fun:tdTom': 'تأجيل مهمة إلى الغد',
    'tab:week': 'تبويب الأسبوع',
    'week:priority': 'أولويات الأسبوع',
    'act:review': 'المراجعة الأسبوعية',
    'week:step': 'المهام التأسيسية',
    'fun:hvWeek': 'حصاد الأسبوع',
    'fun:hvImg': 'حفظ حصاد الأسبوع كصورة',
    'tab:progress': 'تبويب التقدم',
    'act:profile': 'الملف',
    'goto:plan': 'الخطة',
    'act:editPlan': 'تعديل الخطة',
    'act:export': 'تنزيل نسخة احتياطية',
    'fun:usage': 'تقرير الاستخدام',
    'fun:uaOn': 'الموافقة على الإرسال التلقائي',
    'fun:uaOff': 'رفض الإرسال التلقائي',
    'fun:uaToggle': 'تبديل الإرسال التلقائي',
    'fun:ayahOn': 'تشغيل الآية مع الافتتاح',
    'act:tour': 'إعادة الجولة التعريفية',
}


def parse(txt):
    txt = txt.strip()
    return json.loads(txt[txt.index('{'):txt.rindex('}') + 1])


def load(folder):
    reps = []
    for f in sorted(glob.glob(os.path.join(folder, '*.json')) + glob.glob(os.path.join(folder, '*.txt'))):
        try:
            reps.append(parse(open(f, encoding='utf8').read()))
        except Exception:
            print('تخطيت ملفًا لا يحوي تقريرًا:', os.path.basename(f))
    # the sheet exported as CSV: one row per install, the full report in the "report" column
    for f in sorted(glob.glob(os.path.join(folder, '*.csv'))):
        if os.path.basename(f).startswith('usage-'):
            continue  # our own output files
        try:
            with open(f, encoding='utf-8-sig', newline='') as fh:
                for row in csv.DictReader(fh):
                    if row.get('report'):
                        reps.append(parse(row['report']))
        except Exception:
            print('تخطيت ملف CSV لا يحوي عمود report:', os.path.basename(f))
    reps = [r for r in reps if r.get('app') == 'saey']
    # the same tester may appear several times: keep the newest report per rid
    best = {}
    for r in reps:
        k = r.get('rid') or id(r)
        if k not in best or r.get('spanDays', 0) > best[k].get('spanDays', 0):
            best[k] = r
    return list(best.values())


def pct(a, b):
    return f'{round(100 * a / b)}%' if b else '-'


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    folder = sys.argv[1]
    reps = load(folder)
    if not reps:
        print('لا تقارير في', folder)
        sys.exit(1)
    n = len(reps)
    print(f'\nعدد المختبرين: {n}\n')

    rows = []
    for i, r in enumerate(reps, 1):
        span, days = r.get('spanDays', 0), sorted(set(r.get('openDays', [])))
        last14 = [d for d in days if d >= span - 14]
        rows.append({
            'المختبر': f'م{i}',
            'رقم التقرير': r.get('rid', ''),
            'أيام منذ البداية': span,
            'أيام الفتح': len(days),
            'نسبة العودة': pct(len(days), span),
            'آخر 14 يومًا': f'{len(last14)} من {min(14, span)}',
            'عاد في اليوم الثاني': 'نعم' if 1 in days else 'لا',
            'عاد في اليوم الثامن': 'نعم' if 7 in days else ('-' if span < 8 else 'لا'),
            'آخر فتح (يوم)': (days[-1] + 1) if days else '-',
            'الإصدار': r.get('version', ''),
        })
    print('العودة لكل مختبر')
    print('-' * 60)
    for row in rows:
        print(' · '.join(f'{k}: {v}' for k, v in row.items()))

    tot_open = sum(r['أيام الفتح'] for r in rows)
    tot_span = sum(r['أيام منذ البداية'] for r in rows)
    print(f'\nمتوسط نسبة العودة: {pct(tot_open, tot_span)}  (مجموع أيام الفتح ÷ مجموع الأيام منذ البداية)')
    d1 = [r for r in reps if r.get('spanDays', 0) >= 2]
    d7 = [r for r in reps if r.get('spanDays', 0) >= 8]
    print(f'عادوا في اليوم الثاني: {sum(1 for r in d1 if 1 in r.get("openDays", []))} من {len(d1)}')
    print(f'عادوا في اليوم الثامن: {sum(1 for r in d7 if 7 in r.get("openDays", []))} من {len(d7)}')

    keys = set(FEATURES)
    for r in reps:
        keys |= set(r.get('features', {}))
    feats = []
    for k in keys:
        users = [r['features'][k] for r in reps if k in r.get('features', {})]
        feats.append({
            'الميزة': FEATURES.get(k, k),
            'المفتاح': k,
            'استعملها': f'{len(users)} من {n}',
            'نسبة المختبرين': pct(len(users), n),
            'مجموع الاستعمال': sum(u.get('uses', 0) for u in users),
            'متوسط أيام الاستعمال': round(sum(u.get('days', 0) for u in users) / len(users), 1) if users else 0,
            '_n': len(users),
        })
    feats.sort(key=lambda f: (-f['_n'], -f['مجموع الاستعمال']))
    print('\nالميزات (الأكثر استعمالًا أولًا)')
    print('-' * 60)
    for f in feats:
        if f['_n']:
            print(f"{f['الميزة']}: {f['استعملها']} مختبرين · {f['مجموع الاستعمال']} مرة · {f['متوسط أيام الاستعمال']} يوم في المتوسط")
    unused = [f['الميزة'] for f in feats if not f['_n']]
    print('\nلم يستعملها أحد:')
    print('، '.join(unused) if unused else 'لا شيء')

    with open(os.path.join(folder, 'usage-testers.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0]))
        w.writeheader(); w.writerows(rows)
    with open(os.path.join(folder, 'usage-features.csv'), 'w', encoding='utf-8-sig', newline='') as fh:
        cols = [c for c in feats[0] if not c.startswith('_')]
        w = csv.DictWriter(fh, fieldnames=cols, extrasaction='ignore')
        w.writeheader(); w.writerows(feats)
    print(f'\nكُتب الملفان: usage-testers.csv و usage-features.csv في {folder}')


if __name__ == '__main__':
    main()
