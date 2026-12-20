# 📦 RussianPost tracking API client

[![npm](https://img.shields.io/npm/v/@shevernitskiy/post-tracking?logo=npm&style=flat&labelColor=000)](https://www.npmjs.com/package/@shevernitskiy/post-tracking)
[![JSR](https://jsr.io/badges/@shevernitskiy/post-tracking)](https://jsr.io/@shevernitskiy/post-tracking)
![bun](https://img.shields.io/badge/bun-1.5.0-black?style=flat&logo=bun&logoColor=white)
![dependencies](https://img.shields.io/badge/dependencies-0-green?style=flat&labelColor=000)
[![license](https://img.shields.io/github/license/shevernitskiy/post-tracking?style=flat&labelColor=000)](https://github.com/shevernitskiy/post-tracking/blob/main/LICENSE)

This is a super simple API client for the RussianPost Tracking API.
It just fetches the tracking history from the API.

# Installation

## npm

```sh
npm i @shevernitskiy/post-tracking
```

## JSR (Bun / Deno / any JSR-compatible runtime)

```sh
bunx jsr add @shevernitskiy/post-tracking
deno add jsr:@shevernitskiy/post-tracking
```

> [!NOTE]
> The JSR package is published as TypeScript source, without a build step: Bun, Deno and TypeScript bundlers import
> it directly. The npm package is compiled to ESM with `.d.ts` declarations, an AOT-friendly `.aot.ts` source and
> works in plain Node 22+.

# Usage

Create an instance and call the `tracking` method. That's it.

```ts
import { PostTracking } from "@shevernitskiy/post-tracking";

const client = new PostTracking("your_login", "your_password");
const history = await client.tracking(1116949696969);
console.log(history);
```

You can pass an `options` object as a third argument.

```ts
const client = new PostTracking("your_login", "your_password", { language: "ENG" });
```

You can pass an error handler as a fourth argument. If it is set, `tracking` calls it and returns an empty history
on failure instead of throwing.

```ts
const client = new PostTracking("your_login", "your_password", { language: "RUS" }, (error) => {
  console.error(error.message);
});
```

As a result you will get the history:

```js
{
  history: [
    {
      index: 111024,
      place: "Москва 24",
      operation_type: "Прием",
      operation_desc: "Единичный",
      datetime: 2024-07-10T10:31:41.000Z
    },
    {
      index: 111024,
      place: "Москва 24",
      operation_type: "Обработка",
      operation_desc: "Покинуло место приёма",
      datetime: 2024-07-10T13:08:20.000Z
    },
    {
      index: 111974,
      place: "Москва МСП-3 Цех-4 МПКО-Восток",
      operation_type: "Обработка",
      operation_desc: "Прибыло в сортировочный центр",
      datetime: 2024-07-10T14:18:07.001Z
    },
    {
      index: 111974,
      place: "Москва МСП-3 Цех-4 МПКО-Восток",
      operation_type: "Обработка",
      operation_desc: "Сортировка",
      datetime: 2024-07-10T14:32:54.000Z
    }
  ],
  last_operation: "Обработка",
  duration: 434992
}
```

# Development

```sh
bun install
bun test
bun run typecheck
bun run lint
bun run format
bun run build:npm
```

Pull requests, issues and feedback are very welcome.

# License

Copyright 2024, shevernitskiy. MIT license.
