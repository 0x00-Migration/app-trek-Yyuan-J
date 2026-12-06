// The actions of the app, in one place: `node scripts/actions.mjs` writes them into
// acde.config.jsonc ("actions") and prints the tables of README.md and README.en.md.
// src/page/dopame-actions.js implements every name listed here.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const trip = { type: 'integer', minimum: 1, description: 'Id of the trip (list_trips gives them)' };
const object = (properties = {}, required = []) => ({ type: 'object', properties, required, additionalProperties: false });

// name, what it does (English for the config and README.en, Chinese for README.md), parameters
export const ACTIONS = [
  {
    name: 'get_session',
    en: 'Who is signed in in this window: username, e-mail and role; and whether the app has any account yet.',
    zh: '查看这个窗口当前登录的是谁（用户名、邮箱、角色），以及应用里是否已有账户。',
    readOnly: true,
    schema: object(),
  },
  {
    name: 'sign_up',
    en: 'Create an account and sign in. The first account of the app becomes its administrator.',
    zh: '注册账户并登录。应用里的第一个账户自动成为管理员。',
    schema: object(
      {
        username: { type: 'string', minLength: 2, description: 'Name shown to the other travellers' },
        email: { type: 'string', description: 'E-mail address (used to sign in)' },
        password: { type: 'string', minLength: 8, description: 'At least 8 characters with upper and lower case, a digit and a special character' },
      },
      ['username', 'email', 'password'],
    ),
  },
  {
    name: 'sign_in',
    en: 'Sign in with an e-mail address and password.',
    zh: '用邮箱和密码登录。',
    schema: object({ email: { type: 'string' }, password: { type: 'string' } }, ['email', 'password']),
  },
  {
    name: 'sign_out',
    en: 'Sign out of this window.',
    zh: '退出登录。',
    schema: object(),
  },
  {
    name: 'list_trips',
    en: 'The trips of the signed-in account: id, title, dates, number of days and places.',
    zh: '列出当前账户的所有行程（编号、标题、日期、天数、地点数）。',
    readOnly: true,
    schema: object(),
  },
  {
    name: 'create_trip',
    en: 'Create a trip with a title and either dates or a number of days.',
    zh: '新建行程：标题，加上起止日期或天数。',
    schema: object(
      {
        title: { type: 'string', minLength: 1, maxLength: 200 },
        description: { type: 'string' },
        start_date: { type: 'string', description: 'YYYY-MM-DD' },
        end_date: { type: 'string', description: 'YYYY-MM-DD' },
        days: { type: 'integer', minimum: 1, maximum: 90, description: 'Number of days when there are no dates (default 7)' },
        currency: { type: 'string', description: 'ISO code such as CNY, EUR, USD (default EUR)' },
        open: { type: 'boolean', description: 'Also show the trip in the window' },
      },
      ['title'],
    ),
  },
  {
    name: 'open_trip',
    en: 'Show a trip in the window, as a click on its card does.',
    zh: '在窗口里打开某个行程（等同于点它的卡片）。',
    schema: object({ tripId: trip }, ['tripId']),
  },
  {
    name: 'delete_trip',
    en: 'Delete a trip with its days, places, bookings and budget. This cannot be undone.',
    zh: '删除行程及其全部日程、地点、预订和预算，不可撤销。',
    destructive: true,
    changes: { zh: '删除整个行程及其日程、地点、预订和预算', en: 'deletes the whole trip with its days, places, bookings and budget' },
    schema: object({ tripId: trip }, ['tripId']),
  },
  {
    name: 'get_trip',
    en: 'A trip as a whole: its days with their places, the bookings and the budget total.',
    zh: '行程全貌：每天安排的地点、预订清单和预算合计。',
    readOnly: true,
    schema: object({ tripId: trip }, ['tripId']),
  },
  {
    name: 'add_place',
    en: 'Add a place to a trip, optionally on a day (day number, 1 is the first).',
    zh: '给行程添加地点，可同时排到某一天（第几天，1 为第一天）。',
    schema: object(
      {
        tripId: trip,
        name: { type: 'string', minLength: 1 },
        lat: { type: 'number', minimum: -90, maximum: 90 },
        lng: { type: 'number', minimum: -180, maximum: 180 },
        address: { type: 'string' },
        notes: { type: 'string' },
        day: { type: 'integer', minimum: 1, description: 'Day number to put the place on' },
      },
      ['tripId', 'name'],
    ),
  },
  {
    name: 'list_places',
    en: 'The places of a trip with the day each one is planned on.',
    zh: '列出行程里的地点，以及每个地点排在第几天。',
    readOnly: true,
    schema: object({ tripId: trip }, ['tripId']),
  },
  {
    name: 'add_booking',
    en: 'Record a booking (hotel, flight, train, restaurant, activity ...) of a trip.',
    zh: '记录一条预订（酒店、航班、火车、餐厅、活动等）。',
    schema: object(
      {
        tripId: trip,
        title: { type: 'string', minLength: 1 },
        type: { type: 'string', description: 'hotel, flight, train, bus, car, restaurant, event, tour, other (default other)' },
        status: { type: 'string', enum: ['pending', 'confirmed'], description: 'default confirmed' },
        confirmation_number: { type: 'string' },
        time: { type: 'string', description: 'Start, YYYY-MM-DDTHH:mm' },
        end_time: { type: 'string', description: 'End, YYYY-MM-DDTHH:mm' },
        location: { type: 'string' },
        notes: { type: 'string' },
        day: { type: 'integer', minimum: 1, description: 'Day number of the booking' },
      },
      ['tripId', 'title'],
    ),
  },
  {
    name: 'list_bookings',
    en: 'The bookings of a trip.',
    zh: '列出行程的预订。',
    readOnly: true,
    schema: object({ tripId: trip }, ['tripId']),
  },
  {
    name: 'add_budget_item',
    en: 'Record a budget item (an expense) of a trip.',
    zh: '记一笔预算条目（花费）。',
    schema: object(
      {
        tripId: trip,
        name: { type: 'string', minLength: 1 },
        amount: { type: 'number', minimum: 0, description: 'Price in the trip currency' },
        category: { type: 'string', description: 'For example transport, accommodation, food, activities, shopping (default other)' },
        note: { type: 'string' },
      },
      ['tripId', 'name', 'amount'],
    ),
  },
  {
    name: 'list_budget',
    en: 'The budget items of a trip with the total and the amount per category.',
    zh: '列出行程的预算条目，以及合计和各类别小计。',
    readOnly: true,
    schema: object({ tripId: trip }, ['tripId']),
  },
  {
    name: 'open_trip_in_new_window',
    en: 'Open the trip in a second window of the app: the two windows edit the same trip and show each other\u2019s changes live.',
    zh: '在应用的第二个窗口里打开这个行程；两个窗口编辑同一行程，改动实时互相可见。',
    schema: object({ tripId: trip }, ['tripId']),
  },
  {
    name: 'budget_guard',
    en: 'Budget guard (new feature): the red line of the trip, how much is spent, what is left, the share per category and a warning near or over the line. Changes nothing; set_budget_cap sets the red line.',
    zh: '【新功能】预算红线：查看行程红线、已花费、剩余、各类别占比和预警，不改任何数据；设置红线用 set_budget_cap。',
    readOnly: true,
    schema: object({ tripId: trip }, ['tripId']),
  },
  {
    name: 'set_budget_cap',
    en: 'Budget guard (new feature): set the red line of the trip in the trip currency; 0 removes it. It overwrites the red line the trip has now. Returns the same report as budget_guard.',
    zh: '【新功能】设置行程的预算红线（行程货币），0 取消红线；会覆盖行程现有的红线。返回和 budget_guard 一样的报告。',
    destructive: true,
    changes: { zh: '覆盖行程现有的预算红线（0 为取消红线）', en: 'overwrites the red line the trip has now (0 removes it)' },
    schema: object({ tripId: trip, cap: { type: 'number', minimum: 0, description: 'The new red line in the trip currency; 0 removes it' } }, ['tripId', 'cap']),
  },
  {
    name: 'import_places',
    en: 'Place import (new feature): add many places from lines of text, "Name | lat, lng | day 2 | note"; places already in the trip are skipped.',
    zh: '【新功能】批量导入地点：每行“名称 | 纬度, 经度 | 第2天 | 备注”，已存在的同名地点会跳过。',
    schema: object({ tripId: trip, text: { type: 'string', description: 'One place per line' } }, ['tripId', 'text']),
  },
  {
    name: 'suggest_packing',
    en: 'Smart packing (new feature): a packing list for the length of the trip and the chosen kinds of trip; with apply it is added to the trip\u2019s packing list (items it has already are skipped). A kind of trip that does not exist is an invalid_args error that lists the kinds there are.',
    zh: '【新功能】智能行李：按行程天数和出行类型生成行李清单；apply 为真时加入行程的行李清单（已有的不重复）。出行类型写错时返回 invalid_args，并列出可选的类型。',
    schema: object(
      {
        tripId: trip,
        scenarios: { type: 'array', items: { type: 'string', enum: ['abroad', 'beach', 'hiking', 'winter', 'family', 'business'] }, description: 'Kinds of trip' },
        apply: { type: 'boolean', description: 'Add the items to the packing list (default false: only suggest)' },
      },
      ['tripId'],
    ),
  },
  {
    name: 'check_day_pace',
    en: 'Day pace check (new feature): for each day the number of stops, the walking distance, the hours, flags for empty, crowded, long or far days and booking clashes, and a shorter order of the stops. Changes nothing; optimize_day applies the shorter order.',
    zh: '【新功能】日程节奏体检：每天的地点数、步行距离、总时长，标出空闲/过满/过长/过远的日子和预订时间冲突，并给出更短的游览顺序，不改任何数据；要改成更短顺序用 optimize_day。',
    readOnly: true,
    schema: object({ tripId: trip }, ['tripId']),
  },
  {
    name: 'optimize_day',
    en: 'Day pace check (new feature): reorder the stops of one day into the shorter order check_day_pace shows. It replaces the order the day has now. Returns the check_day_pace report after the change, with what was applied.',
    zh: '【新功能】把某一天的游览顺序改成 check_day_pace 给出的更短顺序；会替换这一天现有的顺序。返回改完后的节奏体检报告和实际改了什么。',
    destructive: true,
    changes: { zh: '替换这一天地点现有的游览顺序', en: 'replaces the current order of the stops of that day' },
    schema: object({ tripId: trip, day: { type: 'integer', minimum: 1, description: 'Day number to reorder (1 is the first day)' } }, ['tripId', 'day']),
  },
];

export const toConfig = () =>
  ACTIONS.map((a) => ({
    name: a.name,
    description: a.en,
    inputSchema: a.schema,
    ...(a.readOnly ? { annotations: { readOnly: true } } : a.destructive ? { annotations: { destructive: true } } : {}),
  }));

const params = (schema, lang) => {
  const keys = Object.keys(schema.properties);
  if (!keys.length) return lang === 'zh' ? '（无）' : '(none)';
  return keys.map((k) => `\`${k}\`${schema.required.includes(k) ? '*' : ''}`).join('、');
};
// a pipe inside a cell would end it
const cell = (text) => text.replace(/\|/g, '\\|');
export const tables = () => {
  const changesZh = (a) => (a.destructive ? `是：${cell(a.changes.zh)}` : '否');
  const changesEn = (a) => (a.destructive ? `Yes: ${cell(a.changes.en)}` : 'No');
  const zh = ['| 动作名 | 作用 | 会删改数据 | 参数（* 必填） |', '| --- | --- | --- | --- |', ...ACTIONS.map((a) => `| \`${a.name}\` | ${cell(a.zh)} | ${changesZh(a)} | ${params(a.schema, 'zh')} |`)];
  const en = ['| Action | What it does | Changes or deletes data | Parameters (* required) |', '| --- | --- | --- | --- |', ...ACTIONS.map((a) => `| \`${a.name}\` | ${cell(a.en)} | ${changesEn(a)} | ${params(a.schema, 'en').replace(/、/g, ', ')} |`)];
  return { zh: zh.join('\n'), en: en.join('\n') };
};

const here = dirname(fileURLToPath(import.meta.url));
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const file = join(here, '..', 'acde.config.jsonc');
  let config = readFileSync(file, 'utf8');
  const json = JSON.stringify(toConfig(), null, 2).split('\n').map((l) => '  ' + l).join('\n').trimStart();
  config = config.replace(/\/\/ <actions>[\s\S]*?\/\/ <\/actions>/, () => `// <actions>\n  "actions": ${json},\n  // </actions>`);
  writeFileSync(file, config);
  console.log(`${ACTIONS.length} actions written to acde.config.jsonc`);
  // the tables of the READMEs, between <!-- actions --> and <!-- /actions -->
  const { zh, en } = tables();
  for (const [name, table] of [['README.md', zh], ['README.en.md', en]]) {
    const readme = join(here, '..', name);
    if (!existsSync(readme)) continue;
    const text = readFileSync(readme, 'utf8');
    writeFileSync(readme, text.replace(/<!-- actions -->[\s\S]*?<!-- \/actions -->/, () => `<!-- actions -->\n${table}\n<!-- /actions -->`));
  }
}
