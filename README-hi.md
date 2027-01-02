# dsh-lawcite-adapter

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुकूल) · Node `^24.22.3 || >=26.13.1` · ऑफ़लाइन रीड-ओनली स्थानीय प्लगइन
<!-- /automd:compat -->

## अवलोकन

`dsh-lawcite-adapter` वकीलों, इन-हाउस काउंसल और कानूनी दस्तावेज़ लेखकों के लिए एक ऑफ़लाइन, रीड-ओनली DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML वैधानिक उद्धरण रजिस्टर (दस्तावेज़ हेडर + प्रति उद्धरण एक पंक्ति) पढ़ता है और `rules/lawcite-adapter.yaml` (`LC-001`–`LC-008`) के अनुसार कानून के नाम व अनुच्छेद संख्या, मानक चीनी अनुच्छेद प्रारूप, प्रत्यक्ष उद्धरण पाठ, संस्था-निर्धारित प्रभावशीलता स्थिति, उपयोग/भूमिका, दस्तावेज़ हेडर, अद्वितीय उद्धरण संख्या और शेष टेम्पलेट प्लेसहोल्डर की जांच करता है।

![dsh-lawcite-adapter टूल कार्ड स्क्रीनशॉट](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## त्वरित प्रारंभ

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

2. profile patch में सक्षम करें (डिफ़ॉल्ट `rules/lawcite-adapter.yaml` के साथ तुरंत चलता है):

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. पंजीकरण जांचें और नमूना चलाएँ (पहले `pnpm run build` चलाकर `lib/` बनाएं):

```sh
# macOS / Linux
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
# Windows PowerShell
dsh --profile <name> --dump-config | Select-String 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

अनइंस्टॉल: `dsh plugin --profile <name> remove dsh-lawcite-adapter`

## मुख्य क्षमताएँ

- **उद्धरण सत्यापन के 8 नियम**: कानून का नाम व अनुच्छेद संख्या (`LC-001`), चीनी अनुच्छेद प्रारूप (`LC-002`), शब्दशः उद्धरण पाठ (`LC-003`), प्रभावशीलता स्थिति शब्दावली (`LC-004`), संदर्भ स्थान व तर्क भूमिका (`LC-005`), दस्तावेज़ शीर्षक व प्रकार (`LC-006`), अद्वितीय उद्धरण ID (`LC-007`) और टेम्पलेट प्लेसहोल्डर (`LC-008`) की जांच करता है।
- **स्पष्ट गंभीरता व पारदर्शी `skipped`**: सभी 8 नियम `institutional-configuration` (`info`) श्रेणी में हैं; `LC-004` में `values` खाली होने पर यह चुपचाप पास होने के बजाय `skipped` में रिपोर्ट होता है।
- **संक्षिप्त उद्धरणों के लिए सुरक्षित**: `LC-008` जानबूझकर `略` को बाहर रखता है ताकि `……（略）` जैसे वैध संक्षिप्त उद्धरण गलत रूप से चिह्नित न हों।
- **स्थानीय रीड-ओनली निष्पादन**: शून्य नेटवर्क व मॉडल कॉल, मूल फ़ाइल अपरिवर्तित, `native` व `ptc` मोड समर्थित।

## यह कैसे काम करता है

यह प्लगइन हेडर और उद्धरण पंक्तियों के 7 मुख्य फ़ील्ड्स को संस्करणित YAML नियम पैक (`LC-001`–`LC-008`) के विरुद्ध नियतात्मक रूप से जांचता है और `issues[]` व `skipped[]` आउटपुट देता है, बिना किसी कानून की वैधता या प्रयोज्यता पर निर्णय दिए।

![dsh-lawcite-adapter फ़ील्ड और नियम प्रवाह](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## कमांड, टूल और UI

- **टूल**: `lawcite_adapter` (`file` या इनलाइन `material` JSON/YAML स्वीकार करता है; पूरा संदर्भ [docs/configuration.md](docs/configuration.md) में)।
- **UI**: कोई अतिरिक्त क्लाइंट स्लॉट या स्लैश कमांड नहीं; परिणाम सीधे DSH होस्ट टूल कार्ड में दिखते हैं।

## कॉन्फ़िगरेशन

प्लगइन-स्तरीय कुंजियाँ `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, और `timeoutMs` हैं; नियम-स्तरीय विकल्प `LC-002` `pattern`, `LC-004` `values`, और `LC-008` `terms` को नियंत्रित करते हैं। विवरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: Firm style guide 2026
```

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: पूर्णतः स्थानीय रीड-ओनली ESM प्लगइन (`network: false`, `writes: []`)।
- **कोई कानून डेटाबेस नहीं**: यह सत्यापित नहीं करता कि कोई अधिनियम या अनुच्छेद वास्तव में मौजूद है या वर्तमान में प्रभावी है; औपचारिक उद्धरण से पहले आधिकारिक डेटाबेस से सत्यापन करें।
- **अनुच्छेद विभाजन**: डिफ़ॉल्ट `LC-002` पैटर्न `第X条` (वैकल्पिक `之X`) से मेल खाता है।

## संगतता

- **होस्ट व रनटाइम**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुकूल), Node.js `^24.22.3 || >=26.13.1`, `pnpm@11.28.5`।
- **इतिहास**: [CHANGELOG.md](CHANGELOG.md) देखें।

## विस्तार और उन्नत उपयोग

- **संस्था-विशेष नीतियाँ**: `rules/lawcite-adapter.yaml` की प्रति बनाकर `LC-004` `values` या `LC-002` `pattern` भरें और `rulesFile` से लोड करें।
- **बैच ऑडिट**: बड़ी संख्या में दस्तावेज़ों के लिए `ptc` मोड का उपयोग करें।

## FAQ

**क्या यह जांच सकता है कि उद्धृत कानून वर्तमान में प्रभावी है या नहीं?**  
नहीं। यह पूरी तरह ऑफ़लाइन है और केवल यह जांचता है कि मानवीय सत्यापन के लिए आवश्यक तत्व दर्ज हैं या नहीं।

**रिपोर्ट में `LC-004` `skipped` क्यों दिखता है?**  
क्योंकि डिफ़ॉल्ट रूप से `values` खाली है; जब तक आप अपनी संस्था की स्थिति शब्दावली नहीं भरते, यह स्पष्ट रूप से `skipped` रिपोर्ट करता है।

**क्या `……（略）` को `LC-008` प्लेसहोल्डर मान लेगा?**  
नहीं। `略` को जानबूझकर `LC-008` `terms` से बाहर रखा गया है।

## पारिस्थितिकी तंत्र और अंतर-संचालन

PerryLink DSH प्लगइन परिवार का हिस्सा, जो `dsh-evidence-check`, `dsh-pleading-draft`, और `dsh-contract-stance` के साथ मिलकर काम करता है। पूरी सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` टाइपचेक, यूनिट टेस्ट, `check:citations`, README सिंक जांच, सेल्फ-कंटेंड सत्यापन और लॉकफ़ाइल जांच चलाता है। [Apache-2.0](LICENSE) लाइसेंस के अंतर्गत प्रकाशित।
