# dsh-lawcite-adapter

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन केवल-पठन स्थानीय प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **6,178** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-lawcite-adapter); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-lawcite-adapter` वकीलों, इन-हाउस काउंसिल और कानूनी मसौदा लेखकों के लिए एक ऑफ़लाइन, केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML वैधानिक उद्धरण रजिस्टर (दस्तावेज़ हेडर और प्रति उद्धरण एक पंक्ति) पढ़ता है और कानून के नाम व अनुच्छेद संख्या, मानक चीनी अनुच्छेद प्रारूप, उद्धृत पाठ की उपस्थिति, संगठन-कॉन्फ़िगर प्रभावी-स्थिति मान, उपयोग/उद्देश्य टिप्पणियों, दस्तावेज़ हेडर फ़ील्ड, अद्वितीय उद्धरण संख्या और छूटे हुए टेम्पलेट प्लेसहोल्डर के लिए `rules/lawcite-adapter.yaml` (`LC-001`–`LC-008`) का मूल्यांकन करता है।

![dsh-lawcite-adapter tool card screenshot](docs/assets/dsh-lawcite-adapter-tool-card-2026-12-13.png)

## त्वरित आरंभ

1. प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile <name> add dsh-lawcite-adapter
```

2. इसे अपने प्रोफ़ाइल पैच में सक्षम करें (`rules/lawcite-adapter.yaml` के साथ तुरंत काम करता है):

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
```

3. पंजीकरण सत्यापित करें और बंडल किया गया नमूना चलाएँ (`lib/` बनाने के लिए पहले `pnpm run build` चलाएँ):

```sh
dsh --profile <name> --dump-config | grep 'dsh-lawcite-adapter'
node samples/quickstart/run.mjs --check
```

नमूना इनपुट `samples/quickstart/input/` में और अपेक्षित आउटपुट `samples/quickstart/expected/result.json` में है। अनइंस्टॉल करने के लिए `dsh plugin --profile <name> remove dsh-lawcite-adapter` चलाएँ।

## मुख्य क्षमताएँ

- **उद्धरण सत्यापन के लिए आठ नियम**: कानून का नाम व अनुच्छेद संख्या (`LC-001`), मानक चीनी अनुच्छेद पैटर्न (`LC-002`), शब्दशः उद्धरण उपस्थिति (`LC-003`), प्रभावी-स्थिति शब्दावली (`LC-004`), उपयोग/उद्देश्य फ़ील्ड (`LC-005`), दस्तावेज़ शीर्षक व प्रकार (`LC-006`), अद्वितीय उद्धरण संख्या (`LC-007`) और टेम्पलेट प्लेसहोल्डर (`LC-008`) की जाँच करता है।
- **ईमानदार गंभीरता और स्पष्ट स्किप**: सभी आठ नियम `institutional-configuration` (`info`) के रूप में वर्गीकृत हैं; `LC-004` खाली `values` सूची के साथ आता है और कॉन्फ़िगर होने तक `skipped` में दर्ज होता है।
- **दीर्घवृत्त-सुरक्षित प्लेसहोल्डर स्कैनिंग**: `LC-008` जानबूझकर `略` वर्ण को बाहर रखता है ताकि वैध संक्षिप्त उद्धरण (`……（略）`) चिह्नित न हों।
- **केवल-पठन ऑफ़लाइन निष्पादन**: कोई नेटवर्क या मॉडल कॉल नहीं, `native` व `ptc` दोनों मोड समर्थित, और गैर-घातक पार्स `warnings` लौटाता है।

## कार्यप्रणाली

यह प्लगइन संस्करणित YAML नियमसेट (`LC-001`–`LC-008`) के विरुद्ध सात हेडर और पंक्ति फ़ील्ड की जाँच करता है, और सख्त गैर-निर्णयात्मक सीमाओं के भीतर निष्कर्षों को `issues[]` व अनिष्पादित जाँचों को `skipped[]` में भेजता है।

![dsh-lawcite-adapter field and rule flow](docs/assets/dsh-lawcite-adapter-flow-v5-light.svg)

## कमांड, टूल और UI

- **टूल**: `lawcite_adapter` (`file` या इनलाइन `material` JSON/YAML स्वीकार करता है; `native` व `ptc` मोड में चलता है; पूर्ण स्कीमा और नियम संदर्भ [docs/configuration.md](docs/configuration.md) में हैं)।
- **UI**: अतिरिक्त क्लाइंट स्लॉट या स्लैश कमांड के बिना सीधे DSH होस्ट टूल कार्ड के माध्यम से रेंडर होता है।

## कॉन्फ़िगरेशन

प्लगइन-स्तरीय कुंजियों में `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` और `timeoutMs` शामिल हैं; नियम-स्तरीय विकल्प `LC-002` का `pattern`, `LC-004` के `values` और `LC-008` के `terms` कॉन्फ़िगर करते हैं। [docs/configuration.md](docs/configuration.md) देखें।

```yaml
- insert:
    - id: dsh-lawcite-adapter
      name: dsh-lawcite-adapter
      config:
        onlyRules: [LC-001, LC-002, LC-008]
        skipNotes: Firm style guide 2026
```

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: पूर्णतः स्थानीय, केवल-पठन ESM प्लगइन (`network: false`, `writes: []`), जिसमें कोई आउटबाउंड ट्रैफ़िक, मॉडल कॉल या फ़ाइल परिवर्तन नहीं है।
- **कोई वैधानिक डेटाबेस खोज नहीं**: किसी कानूनी डेटाबेस को शामिल या क्वेरी नहीं करता — यह सत्यापित नहीं कर सकता कि कोई कानून/अनुच्छेद मौजूद है, लागू है, संशोधित/निरस्त हुआ है या मामले पर लागू होता है।
- **अनुच्छेद ग्रैन्युलैरिटी**: डिफ़ॉल्ट `LC-002` रेगेक्स `第X条` (और वैकल्पिक `之X`) से मेल खाता है; पैराग्राफ/आइटम को अलग कॉलम में रखें या `pattern` अनुकूलित करें।

## संगतता

- **होस्ट और रनटाइम**: DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0`, Node.js `>=24.9.0 <25` और `pnpm@11.7.0`।
- **इतिहास**: [CHANGELOG.md](CHANGELOG.md) देखें।

## एक्सटेंशन और उन्नत उपयोग

- **फर्म-विशिष्ट उद्धरण नीतियाँ**: `LC-004` के `values` (जैसे `[现行有效, 已修订, 已废止, 尚未生效]`) भरने या `LC-002` का `pattern` बदलने हेतु `rules/lawcite-adapter.yaml` कॉपी करें और `rulesFile` से लोड करें।
- **डायरेक्टरी-स्तरीय ऑडिट**: बड़े कानूनी दस्तावेज़ बैच का ऑडिट करते समय टूल-स्कीमा ओवरहेड कम करने के लिए `ptc` मोड का उपयोग करें।

## अक्सर पूछे जाने वाले प्रश्न

**क्या यह सत्यापित कर सकता है कि उद्धृत कानून वर्तमान में लागू है?**
नहीं। प्लगइन पूरी तरह ऑफ़लाइन है और केवल यह जाँचता है कि हर उद्धरण में मानव सत्यापन के लिए आवश्यक तत्व दर्ज हैं या नहीं; कानूनी वैधता के लिए आधिकारिक डेटाबेस देखें।

**`LC-004` `skipped` में क्यों दिखता है?**
इसकी `values` सूची खाली आती है ताकि अनकॉन्फ़िगर प्रभावी-स्थिति शब्दावली चुपचाप पास होने के बजाय स्किप के रूप में दर्ज हो।

**क्या लंबे उद्धरण में `……（略）` `LC-008` को ट्रिगर करेगा?**
नहीं। मानक कानूनी उद्धरण दीर्घवृत्त को सुरक्षित रखने के लिए `略` को जानबूझकर `LC-008` के `terms` से बाहर रखा गया है।

## पारिस्थितिकी तंत्र और इंटरऑपरेबिलिटी

[PerryLink](https://github.com/PerryLink) DeepSeek Harness प्लगइन परिवार का हिस्सा, जो `dsh-evidence-check`, `dsh-pleading-draft` और `dsh-contract-stance` के साथ जुड़ता है। सभी 99 प्लगइन [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` टाइप-चेकिंग, Vitest परीक्षण, उद्धरण गार्ड (`check:citations`), README सिंक जाँच, स्व-निहित सत्यापन और लॉकफ़ाइल जाँच चलाता है। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
