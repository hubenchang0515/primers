// Pair exact filenames so adding or reordering lessons cannot create a wrong alternate.
const chapters = [
    ["02.Python", "01.Prepare", "01.预备", [
        ["00.Introduction & installation", "00.Python 的简介与安装"],
        ["01.First line of code", "01.第一行代码"],
    ]],
    ["02.Python", "02.Basic syntax", "02.基础语法", [
        ["00.Variables and basic types", "00.变量与基本类型"],
        ["01.Basic operations", "01.基本运算"],
        ["02.Input & Type conversion", "02.标准输入与类型转换"],
        ["03.Condition", "03.条件控制"],
        ["04.Loop", "04.循环控制"],
        ["05.Pattern Matching", "05.模式匹配"],
        ["06.Exception", "06.异常处理"],
        ["07.Module", "07.模块"],
    ]],
    ["02.Python", "03.Container", "03.容器类型", [
        ["01.Tuple", "01.元组 tuple"],
        ["02.List", "02.列表 list"],
        ["03.Slice", "03.切片操作"],
        ["04.Dictionary", "04.字典 dict"],
        ["05.Set", "05.集合 set"],
        ["06.Iteration", "06.容器迭代"],
        ["07.Unpack", "07.解包操作"],
        ["08.Pattern Matching", "08.模式匹配"],
        ["09.Comprehension", "09.推导式"],
        ["10.String", "10.字符串"],
    ]],
    ["02.Python", "04.Function", "04.函数", [
        ["00.Create & Invoke", "00.创建和调用函数"],
        ["01.Scope", "01.作用域"],
        ["02.Recursive", "02.函数的递归调用"],
        ["03.Default arguments", "03.函数的默认参数"],
        ["04.Keyword arguments", "04.函数的关键字参数"],
        ["05.Arbitrary arguments", "05.函数的可变参数"],
        ["06.Anonymous Functions", "06.匿名函数"],
        ["07.Decorator", "07.装饰器"],
    ]],
    ["02.Python", "05.OOP", "05.面向对象", [
        ["00.Explanation", "00.面向对象的说明"],
        ["01.Create class and object", "01.创建类和对象"],
        ["03.Member visibility", "03.成员的可见性"],
        ["04.Class public members", "04.类的公共成员"],
        ["05.Inheritance & Polymorphism", "05.继承和多态"],
        ["06.Iterators and iterable", "06.迭代器和可迭代对象"],
        ["07.Generator", "07.生成器"],
    ]],
    ["02.Python", "06.Input & Output", "06.输入输出", [
        ["00.File", "00.文件 IO"],
        ["01.Memory", "01.内存 IO"],
    ]],
    ["02.Python", "07.Process", "07.进程控制", [
        ["00.Create processes", "00.创建进程"],
        ["01.Interprocess communication", "01.进程间通信"],
        ["02.Process pool", "02.进程池"],
    ]],
    ["02.Python", "08.Thread", "08.线程控制", [
        ["00.Create threads", "00.创建线程"],
        ["01.Synchronization", "01.线程同步"],
        ["02.Reentrant lock", "02.可重入锁"],
        ["03.Condition variable", "03.条件变量"],
        ["04.Thread pool", "04.线程池"],
    ]],
    ["02.Python", "09.Regular Expressions", "09.正则表达式", [
        ["00.Introduction", "00.说明"],
        ["01.Usage", "01.使用"],
    ]],
    ["02.Python", "10.Network", "10.网络编程", [
        ["01.TCP", "01.TCP"],
        ["02.UDP", "02.UDP"],
    ]],
    ["02.Python", "11.Graphics UI", "11.图形界面", [
        ["00.Introduction", "00.简介"],
        ["01.Qt", "01.Qt"],
        ["02.Qt Theme", "02.Qt Theme"],
    ]],
    ["02.Python", "98.FAQ", "98.常见问题", [
        ["01.Not Printing Output in nohup", "01.在 nohup 中没有打印"],
    ]],
    ["02.Python", "99.API Help Manual", "99.API 帮助手册", [
        ["00.Built-in functions", "00.内建函数"],
        ["01.Built-in modules", "01.内置模块"],
    ]],
    ["03.HTML", "01.Basic", "01.基础", [
        ["00.Structure", "00.文档结构"],
        ["01.Elements & Attributes", "01.元素和属性"],
        ["02.Comment", "02.注释"],
        ["03.Heading", "03.标题"],
        ["04.Paragraph", "04.段落"],
        ["05.Format", "05.格式化"],
        ["06.Quote", "06.引用"],
        ["07.Division", "07.分块"],
        ["08.Image", "08.图片"],
        ["09.Link", "09.链接"],
        ["10.List", "10.列表"],
        ["11.Table", "11.表格"],
        ["90.Semantic", "90.语义化"],
        ["95.Demo", "95.综合示例"],
    ]],
    ["03.HTML", "02.Style", "02.样式", [
        ["01.CSS", "01.CSS 简介"],
        ["02.Selector", "02.选择器"],
        ["03.Color", "03.颜色"],
        ["04.Size", "04.尺寸"],
        ["05.Box model", "05.盒子模型"],
        ["06.Margin & Padding", "06.内外边距"],
        ["07.Border", "07.边框"],
        ["08.Flex layout", "08.弹性布局"],
        ["09.Grid Layout", "09.网格布局"],
        ["10.Float", "10.浮动"],
        ["11.Position", "11.定位"],
        ["12.Background", "12.背景"],
        ["13.Gradient", "13.渐变"],
    ]],
    ["03.HTML", "99.Help Manual", "99.帮助手册", [
        ["02.HTML global attributes", "02.HTML 元素的全局属性"],
        ["11.CSS common properties", "11.CSS 的常用属性"],
    ]],
] as const;

type LanguagePair = readonly [en: string[], zh: string[]];

const translations = new Map<string, LanguagePair>();

function addPair(en: string[], zh: string[]) {
    const pair: LanguagePair = [en, zh];
    translations.set(en.join('/'), pair);
    translations.set(zh.join('/'), pair);
}

addPair(['en'], ['zh']);
addPair(['en', '02.Python'], ['zh', '02.Python']);
addPair(['en', '03.HTML'], ['zh', '03.HTML']);

for (const [category, enChapter, zhChapter, lessons] of chapters) {
    for (const [enLesson, zhLesson] of lessons) {
        addPair(
            ['en', category, enChapter, `${enLesson}.md`],
            ['zh', category, zhChapter, `${zhLesson}.md`],
        );
    }
}

const builtins = { en: 'EX.Built-in functions', zh: 'EX.内建函数' };

export function translatedPaths(path: readonly string[]): LanguagePair | undefined {
    if (path.length === 0) return translations.get('en');

    const [lang, category, chapter, doc] = path;
    // These parallel reference chapters use the same Python symbol in both filenames.
    if ((lang === 'en' || lang === 'zh') && category === '02.Python' && chapter === builtins[lang] && doc) {
        return [['en', category, builtins.en, doc], ['zh', category, builtins.zh, doc]];
    }

    return translations.get(path.join('/'));
}
