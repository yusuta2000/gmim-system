# ADR-0019 — Puan özeti ve Hesap sırası

**Status:** Accepted

**Date:** 2026-12-04

## Context

Kişi önizlemesi “Bu dönem” derken iki ekran da tüm onaylı görevleri kullanıyordu. On baremli 360 px Hesap örneğinde döküm şifre ve görünümü ekranın dışına itiyordu.

## Decision

Fatih A düzenini kabul etti. Hesap’ta kimlik ve puan özeti, görünüm, şifre, onaylı görevler, yardım ve çıkış sırasıyla görünür. Kişi kaydı ve Hesap aynı puan özeti ve döküm düzenini kullanır. Tablo toplamına “Döküm toplamı” denir. Döküm toplamı ile kişinin puanı farklıysa farkın kaynağına ilişkin kapsam açıklanır. Görünürlük ADR-0002’ye bağlıdır.

## Alternatives considered

Dökümü ayarlardan önce açık tutmak, baremleri doğrudan gösterir. Uzun listede ayarlara erişmek için kaydırma gerekir.

## Consequences

Özet ve ayarlar ilk ekranda kalır. Döküm aynı sayfada birkaç satır aşağıdan başlar. Yerleşim kararı iki farklı puan hesabını birbirine bağlamaz.

## Evidence

[Önce ölçümü ve karar](../logbook/2026/2026-12-04-puan-onizlemesi-ve-hesap-incelemesi.md).
