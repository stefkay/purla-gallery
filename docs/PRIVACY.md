# Privacy readiness — review draft, not a published policy

The current bilingual gallery has no checkout, user accounts, newsletter or analytics implementation in the repository. This document is a technical inventory and proposed notice for owner/legal review, not a determination of compliance. Private hosting/provider settings, contracts, retention and actual business status have not been verified. Reassess whenever features or providers change.

## What the application actually does

| Component | Information / purpose | Owner verification before launch |
| --- | --- | --- |
| Vercel hosting and WAF | Serves pages and receives HTTP requests (including Contact POSTs); request/security diagnostics may include IP address, user agent, URL and timestamps. | Confirm logs, retention, access, regions, applicable agreement/DPA, actual firewall and any enabled analytics. |
| Sanity | Published artwork, descriptions, categories and public images; delivers content/assets. Requests to its CDN can carry technical network metadata. Inquiry messages are not saved to Sanity. | Review project/asset and provider settings. Never store customer data in the public catalog. |
| Google Fonts | Current document loads font CSS/files directly from Google's servers; visitors' browsers make external HTTP requests. | Review necessity, provider terms and applicable basis; consider self-hosting the same licensed fonts in a separate PR. |
| Theme setting | The browser's localStorage key `theme` stores light/dark preference. Current implementation also stores system-derived preference on load. | Review storage necessity and applicable ePrivacy/local requirements. Consider persisting only explicit choices. Clearing site data removes the saved preference. |
| Cloudflare Turnstile | Only loaded when the Contact form is enabled and ready. Provider processes client signals for abuse protection; server sends the verification token, not inquiry name/email/message, to Siteverify. | Verify actual widget settings, pre-clearance/cookies, applicable roles, retention, terms and transfer safeguards. Do not equate no analytics with no storage or consent obligations. |
| Resend + recipient mailbox | Optional name, reply email, message, language, relevant published piece/reference and delivery metadata are processed for the inquiry. Mail is delivered to the configured private recipient mailbox; the site does not record messages in Sanity. | Verify the actual recipient/mail provider, settings (including tracking), retention and deletion across delivery logs and mailbox. Resend documents 30-day regular email data retention; confirm applicable plan and all copies. It documents US data storage even when an EU sending region is selected. |
| GitHub/Studio/admin accounts | Used by the owner for code and editorial administration; not a visitor analytics system. | Keep admin accounts/exports private and access-controlled. |

This inventory comes from the current code, not a live network audit. Before enabling real submissions inspect a clean browser session (Network and Application/Storage) for both languages, homepage, detail and Contact; confirm that optional services and provider dashboards match the notice. Do not add a generic consent banner or mandatory consent checkbox without determining the actual lawful basis and storage requirements. Art. 5(3) ePrivacy concerns storage/access to terminal equipment, not only cookies. The current short form disclosure is information, not a consent mechanism.

## Privacy by design and data minimisation

- Contact requires only reply email and message; name is optional, normalizes to null when omitted, and is omitted from the delivered email if absent. Product ID, locale and abuse verification token are technical context, not additional visitor-entered fields.
- No special categories of personal data (GDPR Art. 9) are requested or intentionally collected. Do not request national ID numbers, identity documents, payment card information, phone/address or unnecessary data for an ordinary inquiry. Do not introduce file uploads, profiling or customer records in Sanity. Free-text messages may still contain information that was not requested; a warning is not a technical guarantee that it will never be received.
- Adopt a practical procedure before live sending: if unnecessary sensitive or identifying content is received, restrict access, avoid forwarding it, delete or redact it from the inbox and other accessible copies where appropriate and possible, and handle any legal retention/incident requirements. Verify provider retention limitations; do not promise deletion from every provider system on request instantaneously.
- Inquiries are separate from marketing. The contact form is informational, not a marketing consent mechanism. A future newsletter needs separate verified consent and an updated, approved notice; see the [newsletter-specific draft and plan](NEWSLETTER.md). No newsletter is active. See the [gallery Terms of Use draft](TERMS.md) for appropriate use.

## Owner decisions (before approval)

- [ ] Confirm legal controller name and public privacy contact email, and any additional official address/registration or DPO details that apply. Do not commit the private recipient address, private credentials, home address or customer records.
- [ ] Confirm purposes and legal basis per activity: requested pre-contractual inquiries where applicable; ordinary correspondence and security interests where justified/documented; separate assessment for external fonts, browser storage and other processing. If any consent-based processing is introduced, document the choice and withdrawal process.
- [ ] Set actual deletion/retention periods or criteria for inquiries, mail copies, logs and backups. For example, decide a justified short period for closed general inquiries and a separate criterion where a transaction/dispute creates another obligation; implement the process rather than promising a period that is not followed.
- [ ] Review each provider agreement/DPA, roles, subprocessors, international transfers and applicable safeguards. In particular, an EU sending region does not establish EU-only storage in Resend. Confirm how a visitor can obtain a copy of applicable safeguards.
- [ ] Establish a monitored privacy contact and a repeatable procedure for access, correction, erasure, restriction, portability and objection requests as applicable, complaints and incidents. GDPR generally requires a response within one month; review permitted extensions/exceptions and securely verify identity where necessary. Keep a private request record, not a public CMS document.
- [ ] Have both language texts reviewed for the actual operation and applicable law (Art. 13 GDPR and other relevant local requirements); review any optional cookies/trackers before introduction.

## Bulgarian draft (NOT FOR PUBLICATION)

**Политика за поверителност**

Последна актуализация: [ДАТА]. Администратор на лични данни: [ДЕЙСТВИТЕЛНО ИМЕ НА ЛИЦЕТО/ОРГАНИЗАЦИЯТА]. Контакт за поверителност: [ПУБЛИЧЕН ИМЕЙЛ И ДРУГИ ПРИЛОЖИМИ ДАННИ].

### 1. Каква информация обработваме

Сайтът представя авторски изделия и позволява разглеждането им без регистрация. При използването му хостингът и системите за сигурност могат да обработват технически данни за заявката, като IP адрес, информация за браузъра, посетен адрес и час. При зареждане на снимки и шрифтове браузърът може да се свързва с доставчиците на тези ресурси.

Когато изпратите запитване, обработваме имейла и съобщението, името ви само ако го посочите, избрания език и при приложимост информация за изделието, за което питате. Имейлът и съобщението са необходими за отговор чрез формата; името е незадължително. Формата използва проверка за защита от автоматизирани злоупотреби. Не добавяме автоматично адресите на изпратилите запитвания към маркетингови списъци.

Не изискваме и не събираме целенасочено специални категории лични данни по чл. 9 от GDPR. Моля, не включвайте чувствителни данни, ЕГН, данни от документи за самоличност или банкови карти, нито друга информация, която не е необходима за запитването. Ако получим ненужна такава информация, ограничаваме достъпа и предприемаме действия за изтриване или заличаване на ненужната информация, когато това е възможно и няма приложима законова причина за съхранение. [ПОТВЪРДЕТЕ РЕАЛНАТА ПРОЦЕДУРА И ОГРАНИЧЕНИЯТА НА ДОСТАВЧИЦИТЕ.]

### 2. Защо използваме информацията

Използваме информацията за работа и сигурност на сайта и за отговаряне на запитвания. [ПОТВЪРДЕТЕ И ОПИШЕТЕ КОНКРЕТНОТО ПРАВНО ОСНОВАНИЕ ПО ЧЛ. 6 GDPR ЗА ВСЯКА ЦЕЛ: при поискване на преддоговорни действия може да е приложим чл. 6, пар. 1, б. „б“; при обща кореспонденция/сигурност — документиран законен интерес, когато е приложим, с описание на интереса; отделно преценете външни ресурси и локално съхранение. Ако има обработване въз основа на съгласие, опишете и оттеглянето му.]

### 3. Доставчици и предаване на данни

За предоставяне на сайта използваме Vercel (хостинг и сигурност), Sanity (съдържание и изображения), Google Fonts (шрифтове, докато се зареждат външно), Cloudflare Turnstile (проверка за злоупотреби) и Resend (доставка на запитвания по имейл) до [ДЕЙСТВИТЕЛЕН ДОСТАВЧИК НА ПОЩЕНСКАТА КУТИЯ]. Имейлът, съобщението и името (ако е посочено) се обработват от услугата за изпращане и получаващата поща, но не се записват в публичния каталог в Sanity. За техническата проверка сайтът изпраща на Cloudflare токен за проверка, а не съдържанието на съобщението.

[СЛЕД ПРЕГЛЕД НА ДОГОВОРИТЕ: опишете действителните получатели, роли, предавания извън ЕИП, приложимите механизми/гаранции и как да бъде получено копие от гаранциите. Не твърдете, че данните остават само в ЕС, без доказателство.]

### 4. Съхранение и сигурност

Пазим запитванията за [РЕАЛЕН СРОК ИЛИ КРИТЕРИЙ] и техническите/доставни записи за [РЕАЛНИ СРОКОВЕ ИЛИ КРИТЕРИИ, ВКЛЮЧИТЕЛНО ДОСТАВЧИЦИ И АРХИВИ]. След това ги изтриваме или обезличаваме според действителната процедура, освен когато има приложима необходимост или законово задължение за по-дълго съхранение. Използваме защитена връзка, ограничен достъп и мерки срещу злоупотреби.

### 5. Локално съхранение и бисквитки

Сайтът използва локално съхранение на браузъра за избора между светла и тъмна тема. Можете да изчистите тази настройка чрез настройките за данни на сайта в браузъра. Проверката за сигурност и доставчиците могат да обработват технически сигнали или да използват механизми за съхранение. [ДОПЪЛНЕТЕ СЛЕД РЕАЛЕН ПРОВЕРЕН ИНВЕНТАР НА БИСКВИТКИ/СЪХРАНЕНИЕ, ЦЕЛИ, СРОКОВЕ И НЕОБХОДИМИ МЕХАНИЗМИ ЗА ИЗБОР. ПОТВЪРДЕТЕ ДАЛИ ИМА АНАЛИТИКА, РЕКЛАМНО ПРОСЛЕДЯВАНЕ ИЛИ ДРУГИ УСЛУГИ.]

### 6. Вашите права

В зависимост от приложимото основание и условия можете да поискате достъп, коригиране, изтриване, ограничаване, преносимост или да възразите срещу обработването. Когато обработването се основава на съгласие, можете да го оттеглите за в бъдеще. За упражняване на права се свържете с нас чрез посочения контакт за поверителност. Можете да подадете жалба до компетентния надзорен орган, включително Комисията за защита на личните данни в България (cpdp.bg).

Автоматизираната проверка за сигурност може да възпрепятства изпращането на запитване при неуспешна проверка; [ПОТВЪРДЕТЕ, ЧЕ НЯМА ДРУГИ АВТОМАТИЗИРАНИ РЕШЕНИЯ СЪС ЗНАЧИМО ВЪЗДЕЙСТВИЕ]. При промяна на обработването актуализираме информацията за поверителност и датата ѝ.

## English draft (NOT FOR PUBLICATION)

**Privacy Policy**

Last updated: [DATE]. Data controller: [ACTUAL PERSON/ORGANISATION NAME]. Privacy contact: [PUBLIC EMAIL AND OTHER APPLICABLE CONTACT DETAILS].

### 1. Information we handle

The website presents original artisan pieces and lets visitors explore them without registration. Hosting and security systems may process technical request data such as IP address, browser information, requested URL and timestamp. Visitors' browsers may connect to the providers of photographs and fonts when those resources load.

When you send an inquiry, we process your email and message, your name only if provided, your selected language and, where applicable, the piece you are asking about. Email and message are necessary to respond through the form; your name is optional. The form uses verification against automated abuse. We do not automatically add inquiry addresses to marketing lists.

We do not request or intentionally collect special categories of personal data under Art. 9 GDPR. Please do not include sensitive information, national identification numbers, identity document details, payment card information or other information unnecessary for the inquiry. If we receive unnecessary information of this kind, we restrict access and take steps to delete or redact it where possible and there is no applicable lawful reason to retain it. [CONFIRM THE ACTUAL PROCEDURE AND PROVIDER LIMITATIONS.]

### 2. Why we use the information

We use information to operate and protect the website and respond to inquiries. [CONFIRM AND EXPLAIN THE SPECIFIC ARTICLE 6 GDPR BASIS FOR EACH PURPOSE: requested pre-contractual steps may fall under Art. 6(1)(b); ordinary correspondence and security may rely on documented legitimate interests where applicable, describing those interests; assess external resources and device storage separately. Explain how to withdraw consent for any consent-based processing.]

### 3. Service providers and transfers

We use Vercel (hosting and security), Sanity (content and images), Google Fonts (fonts while loaded externally), Cloudflare Turnstile (abuse verification), and Resend (delivery of inquiries by email) to [ACTUAL MAILBOX PROVIDER]. The email delivery service and receiving mailbox process your email, message and name if provided; the public Sanity catalog does not store them. For the security check the website sends a verification token to Cloudflare, rather than the message contents.

[AFTER REVIEWING AGREEMENTS: identify actual recipients, roles, transfers outside the EEA, applicable transfer mechanisms/safeguards, and how to obtain a copy. Do not claim EU-only storage without evidence.]

### 4. Retention and security

We retain inquiries for [ACTUAL PERIOD OR CRITERIA] and technical/delivery records for [ACTUAL PERIODS OR CRITERIA INCLUDING PROVIDERS AND BACKUPS]. We then delete or anonymise information in accordance with the actual procedure, except where an applicable need or legal requirement warrants longer retention. We use a secure connection, restricted access and abuse-prevention measures.

### 5. Local storage and cookies

The website uses browser local storage for the light or dark theme preference. You can clear this setting via your browser's site-data settings. Security verification and service providers may process technical signals or use device storage mechanisms. [COMPLETE AFTER VERIFYING THE COOKIE/STORAGE INVENTORY, PURPOSES, DURATIONS AND REQUIRED CHOICE MECHANISMS. CONFIRM WHETHER ANALYTICS, ADVERTISING TRACKING OR OTHER SERVICES ARE ENABLED.]

### 6. Your rights

Depending on the applicable legal basis and conditions, you can request access, correction, erasure, restriction, portability or object to processing. Where processing relies on consent, you can withdraw it for future processing. To exercise your rights, contact us via the privacy contact identified above. You can lodge a complaint with a competent supervisory authority, including the Commission for Personal Data Protection in Bulgaria (cpdp.bg).

Automated abuse verification may prevent an inquiry from being submitted if verification fails; [CONFIRM THERE ARE NO OTHER AUTOMATED DECISIONS WITH SIGNIFICANT EFFECTS]. We update this notice and its date when processing changes.

## Publish only after owner review

The draft above is not bundled into the website. The version-controlled config `src/config/privacy.ts` exports a validated notice reader; `approvedNotice` defaults to null. The `/privacy` and `/bg/privacy` routes return 404, links in the footer and Contact are hidden, and the sitemap excludes the routes while no approved notice exists. Live inquiry configuration fails closed at the server as well as being unavailable in the UI. Local and protected-Preview test mode continue to work with synthetic data.

In a separate reviewed PR, replace null with the actual public controller name, public privacy contact email, revision date (YYYY-MM-DD) and approved sections (heading and paragraphs in each supported language). Format as plain text; do not copy any bracketed draft placeholders. Both languages must contain text and valid identity/date/contact fields before the routes become available. Structural validation is not legal review or a guarantee of compliance. No private credentials or extra CMS fields are needed. Rebuild and verify both languages, links, sitemap and actual configuration; follow [INQUIRIES.md](INQUIRIES.md) to separately activate live sending.

References: [GDPR, especially Arts. 5, 6, 9, 12, 13, 15–22, 28, 44–49](https://eur-lex.europa.eu/legal-content/EN-BG/ALL/?uri=CELEX%3A32016R0679), [EDPB guidance on rights](https://www.edpb.europa.eu/sme/be-compliant/respect-individuals-rights_en), [CPDP](https://cpdp.bg/), [ePrivacy Directive](https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX%3A32002L0058), [Vercel DPA](https://vercel.com/legal/dpa), [Sanity DPA](https://www.sanity.io/legal/dpa), [Google privacy policy](https://policies.google.com/privacy), [Turnstile privacy addendum](https://developers.cloudflare.com/turnstile/reference/turnstile-privacy-addendum/), [Turnstile pre-clearance](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/pre-clearance/), [Resend DPA](https://resend.com/legal/dpa), [Resend retention](https://resend.com/docs/knowledge-base/account-quotas-and-limits), [Resend security/storage](https://resend.com/security).
