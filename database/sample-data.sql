-- Synthetic sample records for an isolated development project.
BEGIN;
DO $seed$
BEGIN
 IF EXISTS(SELECT 1 FROM lub.users)
    OR EXISTS(SELECT 1 FROM lub.organizations WHERE id<>'00000000-0000-4000-8000-000000000100') THEN
  RAISE EXCEPTION 'Synthetic sample data requires an empty development database.';
 END IF;
END
$seed$;
INSERT INTO lub.organizations(id,type_code,slug,name_ar,name_en,summary,summary_en,mission,mission_en)
VALUES('00000000-0000-4000-8000-000000000100','Club','demo-computing-club',
'نادي الحوسبة التجريبي','Demo Computing Club','جهة تجريبية لمراجعة مشروع لُبّ.',
'A synthetic organization for reviewing LUB.','تنظيم أنشطة تقنية طلابية.','Organize student computing activities.')
ON CONFLICT(id) DO NOTHING;
INSERT INTO lub.committees(id,organization_id,name,name_en,description,description_en)
VALUES('00000000-0000-4000-8000-000000000200','00000000-0000-4000-8000-000000000100',
'اللجنة التقنية','Technical Committee','لجنة تجريبية.','A synthetic demonstration committee.')
ON CONFLICT(id) DO NOTHING;
INSERT INTO lub.academic_terms(id,academic_year,term_code,name_ar,name_en,start_date,end_date)
VALUES('00000000-0000-4000-8000-000000000300','2026-2027','1',
'الفصل الدراسي الأول 1448','First Semester 2026-2027','2026-08-01','2027-01-31')
ON CONFLICT DO NOTHING;
COMMIT;
