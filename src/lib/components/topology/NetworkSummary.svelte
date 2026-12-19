<script lang="ts">
	import type { NetworkSnapshot } from '#lib/monitoring/types';
	import {
		computeMonitoringStats,
		TIME_RANGE_OPTIONS,
		type DeviceFilter,
		type MonitoringStatsSummary,
		type StatsTimeRange
	} from '#lib/monitoring-stats';
	import {
		Activity,
		AlertTriangle,
		CheckCircle2,
		Clock,
		Filter,
		Radio,
		RefreshCw,
		Server,
		TrendingUp,
		XCircle
	} from 'lucide-svelte';

	let {
		snapshot,
		timeRange = 'today',
		activeFilter = 'all',
		busy = false,
		autoRefresh = true,
		onRangeChange,
		onFilterChange,
		onSelectDevice,
		onRefresh
	}: {
		snapshot: NetworkSnapshot;
		timeRange?: StatsTimeRange;
		activeFilter?: DeviceFilter;
		busy?: boolean;
		autoRefresh?: boolean;
		onRangeChange?: (range: StatsTimeRange) => void;
		onFilterChange?: (filter: DeviceFilter) => void;
		onSelectDevice?: (deviceId: string) => void;
		onRefresh?: () => void;
	} = $props();

	let stats: MonitoringStatsSummary = $derived(
		snapshot.stats && snapshot.stats.range === timeRange
			? snapshot.stats
			: computeMonitoringStats(snapshot, snapshot.samples ?? [], timeRange)
	);

	let formattedUpdated = $derived.by(() => {
		const ms = Date.parse(snapshot.timestamp);
		if (!Number.isFinite(ms)) return 'ไม่ทราบเวลา';
		return new Date(ms).toLocaleTimeString('th-TH', {
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit'
		});
	});

	let maxTrendLatency = $derived(
		Math.max(20, ...stats.trend.map((pt) => pt.avgLatencyMs || 0))
	);

	function toggleFilter(next: DeviceFilter) {
		if (!onFilterChange) return;
		onFilterChange(activeFilter === next && next !== 'all' ? 'all' : next);
	}
</script>

<section class="mb-6 space-y-4" aria-label="Network summary and statistics">
	<!-- Top Statistics Header: Realtime Badge, Last Updated, Time Range Selector, Refresh -->
	<div
		class="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
	>
		<div class="flex flex-wrap items-center gap-2.5">
			<!-- Realtime / Polling / Snapshot Status Badge -->
			<span
				class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold {snapshot.source ===
					'api' && autoRefresh
					? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
					: 'border-border bg-accent text-accent-foreground'}"
			>
				<Radio
					size={13}
					class={autoRefresh ? ' text-emerald-600 dark:text-emerald-400' : 'text-primary'}
				/>
				{#if snapshot.source === 'api'}
					{autoRefresh ? 'Realtime Polling' : 'API Snapshot'}
				{:else}
					{autoRefresh ? 'Simulated Live' : 'Mock Snapshot'}
				{/if}
			</span>

			<span class="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
				<Clock size={13} class="text-muted-foreground" />
				<span>อัปเดตล่าสุด:</span>
				<time datetime={snapshot.timestamp} class="font-mono font-semibold text-foreground">
					{formattedUpdated}
				</time>
			</span>

			{#if onRefresh}
				<button
					type="button"
					onclick={onRefresh}
					disabled={busy}
					class="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
				>
					<RefreshCw size={12} class={busy ? 'animate-spin text-primary' : ''} />
					<span>{busy ? 'กำลังรีเฟรช…' : 'รีเฟรช'}</span>
				</button>
			{/if}
		</div>

		<!-- Time Range Filter Selector -->
		<div
			class="flex flex-wrap items-center gap-1.5"
			role="group"
			aria-label="เลือกช่วงเวลาสถิติ (Time range)"
		>
			<span class="mr-1 text-xs font-medium text-muted-foreground">ช่วงเวลา:</span>
			{#each TIME_RANGE_OPTIONS as option (option.value)}
				<button
					type="button"
					aria-pressed={timeRange === option.value}
					onclick={() => onRangeChange?.(option.value)}
					class="rounded-md px-2.5 py-1 text-xs font-medium transition-colors {timeRange ===
					option.value
						? 'bg-primary text-primary-foreground shadow-xs'
						: 'border border-border bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'}"
				>
					{option.label}
				</button>
			{/each}
		</div>
	</div>

	<!-- Clickable Summary Stat Cards (Drill-down) -->
	<div class="metric-grid" role="group" aria-label="ตัวกรองสถานะอุปกรณ์ (Drill-down cards)">
		<button
			type="button"
			aria-pressed={activeFilter === 'all'}
			onclick={() => toggleFilter('all')}
			class="metric panel text-left transition-colors hover:border-blue-300 {activeFilter === 'all'
				? 'ring-2 ring-blue-600 border-blue-500 bg-blue-50/20'
				: ''}"
		>
			<div class="flex items-center justify-between">
				<small class="font-medium">Total devices (ทั้งหมด)</small>
				<Server size={16} class="text-blue-600" />
			</div>
			<strong>{String(stats.totalDevices).padStart(2, '0')}</strong>
			<p>คลิกเพื่อแสดงอุปกรณ์ทั้งหมดในผัง</p>
		</button>

		<button
			type="button"
			aria-pressed={activeFilter === 'online'}
			onclick={() => toggleFilter('online')}
			class="metric panel text-left transition-colors hover:border-emerald-300 {activeFilter ===
			'online'
				? 'ring-2 ring-emerald-600 border-emerald-500 bg-emerald-50/20'
				: ''}"
		>
			<div class="flex items-center justify-between">
				<small class="font-medium">Online (ออนไลน์)</small>
				<CheckCircle2 size={16} class="text-emerald-600" />
			</div>
			<strong class="text-emerald-700">{String(stats.onlineDevices).padStart(2, '0')}</strong>
			<p>ตอบสนองปกติ · Uptime เฉลี่ย {stats.overallUptimePct}%</p>
		</button>

		<button
			type="button"
			aria-pressed={activeFilter === 'offline'}
			onclick={() => toggleFilter('offline')}
			class="metric panel text-left transition-colors hover:border-red-300 {activeFilter === 'offline'
				? 'ring-2 ring-red-600 border-red-500 bg-red-50/20'
				: ''}"
		>
			<div class="flex items-center justify-between">
				<small class="font-medium">Offline (ออฟไลน์)</small>
				<XCircle size={16} class={stats.offlineDevices > 0 ? 'text-destructive' : 'text-muted-foreground'} />
			</div>
			<strong class:text-destructive={stats.offlineDevices > 0}>
				{String(stats.offlineDevices).padStart(2, '0')}
			</strong>
			<p>ไม่ตอบสนอง · ประวัติหลุด {stats.offlineHistory.length} ครั้ง</p>
		</button>

		<button
			type="button"
			aria-pressed={activeFilter === 'degraded'}
			onclick={() => toggleFilter('degraded')}
			class="metric panel text-left transition-colors hover:border-amber-300 {activeFilter ===
			'degraded'
				? 'ring-2 ring-amber-600 border-amber-500 bg-amber-50/20'
				: ''}"
		>
			<div class="flex items-center justify-between">
				<small class="font-medium">Degraded / High Load</small>
				<AlertTriangle
					size={16}
					class={stats.degradedDevices > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-muted-foreground'}
				/>
			</div>
			<strong class:text-amber-600={stats.degradedDevices > 0} class:dark:text-amber-400={stats.degradedDevices > 0}>
				{String(stats.degradedDevices).padStart(2, '0')}
			</strong>
			<p>Latency เฉลี่ย {stats.avgLatencyMs} ms · โหลด {stats.avgUtilization}%</p>
		</button>
	</div>

	{#if activeFilter !== 'all'}
		<div
			class="flex items-center justify-between rounded-lg border border-border bg-accent px-4 py-2 text-xs text-accent-foreground"
		>
			<span class="flex items-center gap-1.5 font-medium">
				<Filter size={13} class="text-primary" />
				กำลังกรองเฉพาะอุปกรณ์สถานะ:
				<strong class="uppercase">{activeFilter}</strong>
			</span>
			<button
				type="button"
				onclick={() => onFilterChange?.('all')}
				class="font-semibold text-accent-foreground underline hover:opacity-80"
			>
				ล้างตัวกรอง (แสดงทั้งหมด)
			</button>
		</div>
	{/if}

	<!-- Trend Chart & Per-Device Uptime Breakdown -->
	<div class="grid grid-cols-1 gap-4 lg:grid-cols-12">
		<!-- Trend Chart Panel -->
		<div class="panel p-5 lg:col-span-7">
			<div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
				<div>
					<h3 class="text-sm font-semibold text-card-foreground flex items-center gap-1.5">
						<TrendingUp size={15} class="text-primary" />
						แนวโน้มความเสถียรและเวลาตอบสนอง (Uptime & Latency Trend)
					</h3>
					<p class="text-xs text-muted-foreground mt-0.5">
						คำนวณจาก {stats.totalSamples} ตัวอย่างข้อมูล · ลิงก์ทำงานปกติ {stats.onlineLinks}/{stats.onlineLinks +
							stats.offlineLinks} เส้น
					</p>
				</div>
				<div class="flex items-center gap-3 text-[11px] font-medium text-muted-foreground">
					<span class="inline-flex items-center gap-1">
						<span class="inline-block h-2.5 w-2.5 rounded-xs bg-emerald-500"></span>
						Uptime %
					</span>
					<span class="inline-block h-2.5 w-2.5 rounded-xs bg-primary"></span>
					<span>Latency (ms)</span>
				</div>
			</div>

			{#if stats.trend.length > 0}
				<div class="mt-4">
					<div
						class="grid items-end gap-1.5 h-32 pt-2 px-1"
						style:grid-template-columns={`repeat(${stats.trend.length}, minmax(0, 1fr))`}
						role="img"
						aria-label="กราฟแนวโน้ม Uptime และ Latency ตามช่วงเวลา"
					>
						{#each stats.trend as point (point.bucket)}
							{@const latencyHeightPct = Math.min(
								100,
								Math.max(10, Math.round((point.avgLatencyMs / maxTrendLatency) * 100))
							)}
							<div
								class="group relative flex flex-col items-center justify-end h-full gap-1"
								title={`${point.label} — Online ${point.onlinePct}% | Latency ${point.avgLatencyMs}ms`}
							>
								<div class="w-full flex items-end justify-center gap-0.5 h-24">
									<div
										class="w-1/2 rounded-t transition-colors {point.offlineCount > 0
											? 'bg-amber-500'
											: 'bg-emerald-500'}"
										style:height={`${Math.max(8, Math.round(point.onlinePct))}%`}
									></div>
									<div
										class="w-1/2 rounded-t bg-primary/85 transition-colors"
										style:height={`${latencyHeightPct}%`}
									></div>
								</div>
								<span class="text-[10px] text-muted-foreground font-mono truncate max-w-full">
									{point.label}
								</span>
							</div>
						{/each}
					</div>
				</div>
			{:else}
				<p class="py-10 text-center text-xs text-muted-foreground">
					ยังไม่มีข้อมูลแนวโน้มสำหรับช่วงเวลานี้
				</p>
			{/if}
		</div>

		<!-- Per-Device Uptime % Summary -->
		<div class="panel p-5 lg:col-span-5">
			<div class="flex items-center justify-between pb-3 border-b border-border">
				<div>
					<h3 class="text-sm font-semibold text-card-foreground flex items-center gap-1.5">
						<Activity size={15} class="text-success" />
						อัตราออนไลน์รายอุปกรณ์ (Per-Device Uptime)
					</h3>
					<p class="text-xs text-muted-foreground mt-0.5">คลิกชื่ออุปกรณ์เพื่อดูรายละเอียดเชิงลึก</p>
				</div>
				<span class="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/50 dark:border-emerald-900 px-2 py-0.5 rounded-full">
					เฉลี่ย {stats.overallUptimePct}%
				</span>
			</div>

			<div class="mt-3 space-y-2 max-h-40 overflow-y-auto pr-1">
				{#each snapshot.devices as dev (dev.id)}
					{@const devStat = stats.deviceStats[dev.id]}
					{@const uptime = devStat ? devStat.uptimePct : dev.status === 'online' ? 100 : 0}
					<button
						type="button"
						onclick={() => onSelectDevice?.(dev.id)}
						class="w-full flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/60 px-3 py-1.5 text-left text-xs hover:border-ring hover:bg-accent/50 transition-colors"
					>
						<div class="min-w-0 flex-1">
							<div class="font-medium text-foreground truncate">{dev.name}</div>
							<div class="text-[11px] text-muted-foreground font-mono">
								{dev.latency} ms · Load {dev.utilization}%
							</div>
						</div>
						<div class="text-right shrink-0">
							<span
								class="inline-block rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold {uptime >=
								99
									? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
									: uptime >= 90
										? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
										: 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'}"
							>
								{uptime}%
							</span>
						</div>
					</button>
				{/each}
			</div>
		</div>
	</div>
</section>
