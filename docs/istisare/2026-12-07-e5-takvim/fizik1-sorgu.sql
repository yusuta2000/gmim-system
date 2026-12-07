-- Fizik 1 teşhisi: YALNIZ OKUR. Production'da Neon SQL Editor'de çalıştırılır (Fatih ya da repo sahibi).
-- Soru: takvimdeki 5 kutu 1 sınav + bağsız gözetmenlik görevleri mi, yoksa birden çok sınav satırı mı?
-- Çıktıda ad yerine yalnız kişi kimliğinin son 4 karakteri döner; sonuç sayılarıyla paylaşılır.
BEGIN TRANSACTION READ ONLY;

-- 1) GMİM'de adı "fizik" geçen sınavlar (aynı ders için birden çok satır var mı?)
SELECT e.id, e."courseCode", e."courseName", e.date::date AS gun, e."timeSlot",
       e."requiredSupervisors" AS gereken,
       (SELECT count(*) FROM "ExamSupervisor" s WHERE s."examId" = e.id) AS gozetmen_satiri
FROM "Exam" e
WHERE e.department = 'GMIM' AND (e."courseName" ILIKE '%fizik%' OR e."courseCode" ILIKE '%fiz%')
ORDER BY e.date;

-- 2) O sınavların günlerindeki "fizik" geçen görevler: sınava bağlı mı (kaynak + [SINAV] notu)?
SELECT t.id, t.date::date AS gun, t.description, t.status, t.source, t.points,
       right(t."assistantId", 4) AS kisi,
       (t.source = 'auto_assigned' AND t.notes LIKE '%[SINAV] %') AS sinava_bagli,
       substring(t.notes from '\[SINAV\] (\S+)') AS bagli_sinav_id
FROM "Task" t
JOIN "ResearchAssistant" r ON r.id = t."assistantId" AND r.department = 'GMIM'
WHERE t.description ILIKE '%fizik%'
  AND t.date::date IN (SELECT e.date::date FROM "Exam" e
                       WHERE e.department = 'GMIM' AND (e."courseName" ILIKE '%fizik%' OR e."courseCode" ILIKE '%fiz%'))
ORDER BY t.date, sinava_bagli;

ROLLBACK;
