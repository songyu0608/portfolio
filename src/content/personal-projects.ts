// 프로젝트 목록에만 노출한다. 상세 경로가 없는 도구는 프로젝트 컬렉션에 추가하지 않는다.
export const translationExtension = {
  slug: 'udemy-quiz-translator',
  repo: 'udemy-quiz-translator-ja',
  category: 'Extension',
  ja: {
    title: 'Udemyクイズ日本語翻訳',
    summary:
      '英語の問題文と選択肢に日本語訳を添えるChrome拡張機能です。用語辞書で専門用語の英語表記を保ちます。',
    note: '問題番号を認識できるのは英語・韓国語の画面です。日本語の画面には対応していません。',
    install:
      'デスクトップ版Chrome 138以降でTranslator APIが必要です。GitHubからZIPをダウンロードし、解凍して拡張機能として読み込みます。',
  },
  en: {
    title: 'Udemy Quiz Translator (JA)',
    summary:
      'This Chrome extension adds Japanese translations alongside English questions and answer choices. A glossary keeps technical terms in English.',
    note: 'Question numbers are recognized in the English and Korean interfaces. The Japanese interface is not supported.',
    install:
      'Requires desktop Chrome 138 or later with the Translator API. Download the ZIP from GitHub, extract it and load the unpacked extension.',
  },
} as const;

export const personalTools = [
  {
    repo: 'exam-import-cloud',
    title: 'Exam Import Cloud',
    category: 'Cloud demo',
    tech: ['Python', 'AWS SAM', 'REST API'],
    ja: {
      summary:
        '取り込み前に問題集のJSONを検証し、IDの重複や正解の指定ミスを問題ごとに表示します。',
      note: 'ローカル環境とAWSのモックで検証しました。AWSには未デプロイです。',
    },
    en: {
      summary:
        'Checks quiz JSON before import and flags duplicate IDs and invalid answers by question.',
      note: 'Tested locally and with AWS mocks. Not deployed to AWS.',
    },
  },
  {
    repo: 'question-bank-review',
    title: 'Question Bank Review',
    category: 'Review tool',
    tech: ['Python', 'SQLite', 'REST API'],
    ja: {
      summary:
        'ローカルのGitリポジトリで問題集の2つの版を比較し、追加・削除・変更された問題を抽出します。',
      note: 'ブラウザーで変更前後の選択肢や正解を見比べられるローカルツールです。',
    },
    en: {
      summary:
        'Compares two Git revisions of a question bank to find added, removed and edited questions.',
      note: 'This local tool shows the old and new answer choices and correct answers in your browser.',
    },
  },
] as const;
