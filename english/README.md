# 英語学習アプリ / English Learning App

日本語と英語の両方のUIに対応した英語学習アプリです。

## 機能 / Features

- **単語リスト / Word List**: 登録されている単語を一覧表示
- **フラッシュカード / Flashcard**: クリックで英語⇔日本語を切り替え
- **クイズ / Quiz**: 4択クイズで学習効果を確認

## 起動方法 / How to Run

### 1. 依存関係のインストール / Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. アプリの起動 / Start the App
```bash
python app.py
```

### 3. ブラウザでアクセス / Open in Browser
```
http://localhost:5000
```

## 使い方 / Usage

1. 右上の「日本語」「English」ボタンでUIの言語を切り替えられます
2. メニューから「単語リスト」「フラッシュカード」「クイズ」を選択
3. フラッシュカードはクリックで表裏を切り替え
4. クイズで正解率をチェック！

## 技術スタック / Tech Stack

- **Backend**: Python Flask
- **Frontend**: HTML5, CSS3, JavaScript
- **Features**: 多言語対応UI (日本語/英語)
