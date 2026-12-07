# ADR-0038 — Giriş kapağı kendi başlık ölçeğini kullanır

**Status:** Accepted

**Date:** 2026-12-07

## Context

E3.7 sörveyinin G05 bulgusu, DESIGN.md'deki sabit giriş başlığı ölçeğiyle mevcut editoryal kapağın akışkan başlığını karşılaştırdı. 390 px'te “Ar.Gör Portalı” 59,08 px, “Bölümünüzü seçin” 28 px ölçüldü. Fatih iki görünümü yan yana gördü ve mevcut editoryal kapağı seçti.

## Decision

Giriş ekranında (`/`) “Ar.Gör Portalı” kapağın akışkan başlığıdır. Telefon görünümünde `clamp(44px, 7dvh, 68px)`, 768 px ve üzerinde `clamp(64px, min(15cqi, 14dvh), 136px)` kullanılır. Bölüm seçiminin ve giriş formunun başlıkları `page-title` rolünü kullanır. Telefon görünümünde 28 px, masaüstünde 24 px.

## Etki

| Dokunduğu | Ne |
|---|---|
| Ekran tipleri | Giriş ekranının editoryal kapağı ve formu |
| Kalıplar | Giriş formundaki mevcut `page-title` metin rolünün kapsamı açıklanır |
| Ortak parçalar | yok |
| Değişen kararlar | yok |
| DESIGN.md | Typography ve `page-title` rolü |

## Evidence

320, 390, 1280 ve 1440 px'te açık ve koyu olmak üzere sekiz ölçüm. İki bölüm seçeneği her koşuda ilk görünümde. Yatay taşma 0. [G05 ve tarayıcı ölçüleri](../istisare/2026-12-07-kapanmis-isler-sorveyi/olcum.md#düzeltme-kanıtları).
