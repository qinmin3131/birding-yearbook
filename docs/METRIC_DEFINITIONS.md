# AnnualData v1 — 统计口径与页面规则
状态：协议设计基线 v0.3.0；真实表格适配待样例验证。JSON Schema 为结构契约，本文件为语义契约。

## 通用原则
- 统计范围为所选自然年内有效记录；日期按观测地点当地日历日期，不按上传时间。coverage 是已知数据覆盖区间，不是首末观测日期；未知则省略。未完整覆盖全年时显示截至日期或实际区间，未知覆盖期显示“基于已提供记录”。
- Checklist 按稳定报告 ID 去重，Observation 按报告和标准物种 ID 归并；不要用日期+地点冒充唯一报告 ID。缺稳定 ID 时由适配器依据真实格式制定并测试去重规则，无法确定则省略受影响指标。物种分类版本、地点标准化由适配器明确记录；不合并未确认的异名或地点。未鉴定到种的记录不计入物种数。
- 缺失字段省略，不用 null、空字符串、-1 或 0 代替。0 表示已确认的零。所有数字为非负安全整数。未知数量不当作零，不用估算填充。来源 table/manual/paste 由应用另存，非交换协议字段。用户确认粘贴/手填数据不等于系统核实。
- 同值排序：优先稳定 ID（外部数据无 ID 时按 Unicode 字符串顺序）；月份并列取较早月份，日期并列取较早日期再稳定 ID。不得暗示并列第一是唯一第一，页面可使用“之一”。

## 字段定义
| 字段 | 口径 |
|---|---|
| overview.reportCount | 唯一有效报告数 |
| overview.observationDays | 至少一份有效报告的不同本地日期数 |
| overview.speciesCount | 有效报告中的不同标准物种数 |
| overview.provinceCount / cityCount | 标准行政区 ID 去重；有未解析地点导致总数无法确认时省略相应字段 |
| overview.locationCount | 标准观测地点 ID 去重 |
| overview.individualCount | 记录只次总和，不代表不同个体数；有未知数量且无法确认完整总数时省略 |
| monthly[].reportCount / observationDays / speciesCount | 同口径按月份分组；物种数不可跨月相加作为全年物种数 |
| monthly[].firstSeenThisYearCount | 首次出现在当年已提供记录中的物种数；数据不足全年时不得声称完整年度首次 |
| peakMonth | 按 reportCount 最大月份选择，其他指标取同月；不混用鸟种数峰值 |
| firstEncounter | 最早有效报告的日期、公开安全地点和报告物种数 |
| mostFrequentSpecies | 按包含该种的不同报告数排名；months 为实际出现月份集合，不表示连续出现 |
| regularSpecies | 至少跨三个自然季节的物种，按覆盖季节数、月份数、报告数降序，取最多4种；四季为3–5、6–8、9–11、12/1/2月；只有四季均出现才使用“贯穿四季” |
| singleReportSpeciesCount | 仅出现在恰好一份报告中的不同物种数，不是仅观察一只 |
| lifeSpeciesCount | 当年物种集合减去截至上年末完整历史名录集合；必须有 historyBaseline.complete=true 且 through=上年12月31日；没有历史基线则省略，不用年度首次出现替代 |
| largestChecklist | 按单份报告已确认总只次最大选择；若有未知数量可能影响排名则省略 |
| favoriteLocationByVisits | 按标准地点不同观测日期数排名；同一天同一地点多份报告计一次到访；非用户主观最爱 |
| uniqueSpeciesLocation | 在所提供年度记录中仅于该标准地点出现的物种数最多的地点；若地点未解析影响独有判断则省略；不代表当地特有种 |
| conservation | 不同物种数；国家一级、二级按适用中国名录及版本；IUCN 统计 NT、VU、EN、CR（如存在 EW/EX 记录应人工核对，默认不纳入）；三项可能交叉，不相加；必须有相应版本及完整匹配依据 |

## 语义校验（JSON Schema 之外）
1. 所有日期合法且属于 year；historyBaseline.through 例外，必须为上年末。coverage.start<=end，记录日期应位于覆盖区间。月份唯一，months 唯一且升序；月记录若无任何指标则拒绝。
2. 已有对应总量时：观鸟日<=报告数、月/单次/地点鸟种数<=全年鸟种数、单报告物种数及生命鸟数<=全年鸟种数、各保护等级<=全年鸟种数、地点独有种数<=该地点种数；高频物种报告数<=总报告数。月份报告数或观鸟日之和不得超过相应年度值；只有12个月均已确认且同范围时要求相等。已提供的月首次出现数合计不得超过全年种数。
3. peakMonth 必须与已提供月数据一致，且不得低于其他已知月份报告数；若完整月数据缺失则接受用户确认的峰值，标记未核验。其他重叠字段同样检查明显冲突；不静默改写。
4. 文本输入限制建议 64 KiB UTF-8、最大嵌套深度 8；仅 JSON.parse 后结构校验，未知字段、未来版本、非法格式给出字段路径与原因。不得 eval，不接受外部 URL、原始照片或坐标。地点文本可能含敏感信息，导出前人工确认并支持编辑公开名称。
5. 部分数据允许生成报告。数值 0 正常保留；无覆盖证据不补齐月份，不将缺失月份画成零。

## 页面启用规则
| 页面 | 最低依赖 / 降级 |
|---|---|
| 封面、开场、结语 | year；无图用文字/色块；结语统计只显示已有字段 |
| 年度总览 | overview 至少一个字段；四主指标优先 reportCount、observationDays、speciesCount、provinceCount；不足则减少卡片 |
| 时间足迹 | monthly 有至少一个 reportCount 或 observationDays；缺失月份显示无数据 |
| 最活跃月份 | peakMonth；不得仅凭部分月份推断全年峰值 |
| 年度第一次 | firstEncounter.date |
| 年度主角 | mostFrequentSpecies.name/reportCount |
| 全年老朋友 | regularSpecies 非空；未覆盖四季则标题降级为“常见的老朋友” |
| 年度新相遇 | lifeSpeciesCount + historyBaseline；否则跳过，不展示无意义的当年全部首次记录数 |
| 一期一会 | singleReportSpeciesCount 已知且大于0 |
| 年度大场面 | largestChecklist.date/individualCount |
| 年度主场 | favoriteLocationByVisits |
| 年度地图 | 用户主动提供已脱敏且有权使用的截图；否则地区数字页或跳过 |
| 宝藏地点 | uniqueSpeciesLocation |
| 珍贵相遇 | conservation 至少一项及相应名录版本；中性保护文案 |
| 故事、摄影、自由页 | 用户主动添加，可重复；不推断故事 |

所有统计页面可删除或重新添加；数据更新只更新绑定元素，不覆盖用户照片、文字或位置。字段缺失时提示而不是生成伪数据。以上口径为本轮建议冻结基线，真实表格未验证，不应宣称分析已实现。
