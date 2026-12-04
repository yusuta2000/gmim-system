# ADR-0020 — Bildirim satırı ve kayıt hedefi

**Status:** Accepted

**Date:** 2026-12-04

## Context

416 px masaüstü panelinde ve mobilde ortak satırın dışa taşan hedefi yatay kaydırma oluşturuyordu. Tarihin mesajla aynı genişliği paylaşması, birden çok “Onay bekleyen görev” bildirimini ayıran görev adını kesiyordu.

## Decision

Fatih A düzenini kabul etti. Tarih başlığın sağında, mesaj tam satır genişliğinde altında görünür. Okunmamış satır, nokta ve yazı ağırlığıyla ayrışır. Dikey liste ile alttaki toplu okundu düğmesi ayrı kalır.

Yetkili yönetici, erişilebilir bir görevle eşleşen onay bildiriminden Onaylar içinde o görevi açar. Görev adı bildirimde başlık olabilir. Dekan görev hangi bölüme aitse o bölümde açar. Görevle eşleşmeyen bildirim mevcut liste hedefine gider. Daimi görev değişikliği aynı tür kodunu paylaşır ve kendi liste akışını korur.

## Alternatives considered

Tarihi mesajın altına almak başlığı genişletir ve her bildirime ek bir satır getirir. 360 px örneğinde A beş, bu düzen dört tam bildirim gösterdi.

## Consequences

Liste yalnız dikey kayar. Bir kaydın görünürlüğünü mevcut görev yetkisi belirler. Bu karar ADR-0016’nın zil, katman ve tarih grubu kurallarıyla birlikte uygulanır.
