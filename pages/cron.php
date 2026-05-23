<?php /* Page: cron — Cron Expression Builder */ ?>
<div id="page-cron" class="page-section">
  <div class="flex items-center gap-3 mb-6">
    <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#6366f1,#4f46e5);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(99,102,241,.3);">
      <i data-lucide="timer" style="width:22px;height:22px;color:#fff;"></i>
    </div>
    <div>
      <h2 class="heading font-bold text-xl" style="color:var(--ink);">Cron Expression Builder</h2>
      <p class="text-sm" style="color:var(--muted);">Visual cron builder · next 10 run times · plain-English explanation</p>
    </div>
  </div>

  <!-- Quick presets -->
  <div class="glass-card p-4 sm:p-5 mb-5">
    <label class="stat-label mb-3 block">Quick Presets</label>
    <div class="flex flex-wrap gap-2 mb-4">
      <?php $presets = [
        ['Every minute','* * * * *'],['Every 5 min','*/5 * * * *'],['Every hour','0 * * * *'],
        ['Daily midnight','0 0 * * *'],['Weekly Mon','0 0 * * 1'],['Monthly 1st','0 0 1 * *'],
        ['Weekdays 9am','0 9 * * 1-5'],['Every 15 min','*/15 * * * *'],
      ]; foreach($presets as [$l,$v]): ?>
      <button class="tab-btn" onclick="cronUsePreset('<?=htmlspecialchars($v)?>')"><?=htmlspecialchars($l)?></button>
      <?php endforeach; ?>
    </div>

    <!-- Expression input -->
    <div class="flex gap-2">
      <input id="cronExpr" type="text" value="* * * * *" oninput="cronParse()"
        style="flex:1;font-family:'DM Mono',monospace;font-size:18px;font-weight:700;border:2px solid var(--border);border-radius:12px;padding:12px 16px;outline:none;letter-spacing:.08em;color:var(--accent);"
        onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
    </div>
    <div class="flex gap-4 mt-2" style="font-family:'DM Mono',monospace;font-size:11px;font-weight:600;color:var(--muted);letter-spacing:.08em;">
      <span>MIN</span><span>HOUR</span><span>DOM</span><span>MON</span><span>DOW</span>
    </div>

    <div id="cronHuman" style="margin-top:14px;padding:12px 16px;background:var(--accent-glow);border-radius:10px;font-size:14px;font-weight:600;color:var(--accent);"></div>
    <div id="cronError" style="display:none;margin-top:8px;color:var(--danger);font-size:13px;font-weight:600;"></div>
  </div>

  <!-- Visual sliders -->
  <div class="glass-card p-4 sm:p-5 mb-5">
    <label class="stat-label mb-3 block">Visual Builder</label>
    <div class="grid gap-3" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
      <?php $fields = [['cronMin','Minute','0-59','*'],['cronHour','Hour','0-23','*'],['cronDom','Day of Month','1-31','*'],['cronMon','Month','1-12','*'],['cronDow','Day of Week','0-6','*']]; foreach($fields as [$id,$label,$range,$def]): ?>
      <div>
        <label class="stat-label mb-1 block"><?=$label?> <span style="color:var(--muted);font-weight:400;">(<?=$range?>)</span></label>
        <input type="text" id="<?=$id?>" value="<?=$def?>" oninput="cronFromFields()"
          style="width:100%;font-family:'DM Mono',monospace;font-size:14px;border:2px solid var(--border);border-radius:8px;padding:8px 12px;outline:none;"
          onfocus="this.style.borderColor='var(--accent)'" onblur="this.style.borderColor='var(--border)'">
      </div>
      <?php endforeach; ?>
    </div>
  </div>

  <!-- Next runs -->
  <div id="cronNextRuns" style="display:none;" class="glass-card p-4 sm:p-5"></div>
</div>
