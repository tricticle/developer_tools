<?php /* Page: qr — included by index.php */ ?>

    <div id="page-qr" class="page-section">
        <div class="flex items-center gap-3 mb-6">
            <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#0ea5e9,#3b5bdb);display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(14,165,233,.3);">
                <i data-lucide="qr-code" style="width:22px;height:22px;color:#fff;"></i>
            </div>
            <div>
                <h2 class="heading font-bold" style="font-size:var(--fs-xl);color:var(--ink);">QR Code Generator</h2>
                <p style="font-size:var(--fs-sm);color:var(--muted);">Encode URLs, text, contacts, payments, events &amp; more — download as SVG, PNG, or JPG</p>
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- LHS: Controls -->
            <div class="glass-card" style="padding:var(--sp-4);">
                <!-- Content input -->
                <div style="margin-bottom:var(--sp-3);">
                    <label class="font-bold" style="font-size:var(--fs-sm);color:var(--ink);display:block;margin-bottom:8px;">Content to Encode</label>
                    <div style="position:relative;">
                        <i data-lucide="pencil-line" style="position:absolute;left:13px;top:13px;width:15px;height:15px;color:var(--muted);pointer-events:none;z-index:1;"></i>
                        <textarea id="qrInput" class="case-textarea" rows="3" style="padding-left:36px;" placeholder="https://yourwebsite.com — URL, text, phone, email…" oninput="qrGenerate()"></textarea>
                    </div>
                </div>
                <!-- Type tabs -->
                <div class="flex flex-wrap gap-2 mb-4">
                    <?php foreach([
                        ['url','link','URL'],
                        ['text','type','Text'],
                        ['email','mail','Email'],
                        ['phone','phone','Phone'],
                        ['whatsapp','message-circle','WhatsApp'],
                        ['sms','message-square','SMS'],
                        ['wifi','wifi','Wi-Fi'],
                        ['vcard','user','vCard'],
                        ['geo','map-pin','Location'],
                        ['event','calendar','Event'],
                        ['upi','indian-rupee','UPI'],
                        ['crypto','bitcoin','Crypto'],
                    ] as [$t,$ic,$lab]): ?>
                    <button class="case-btn" id="qrType_<?=$t?>" onclick="qrSetType('<?=$t?>')" title="<?=$lab?>">
                        <i data-lucide="<?=$ic?>" class="icon-sm"></i> <?=$lab?>
                    </button>
                    <?php endforeach; ?>
                </div>

                <!-- Wi-Fi fields (hidden by default) -->
                <div id="qrWifiFields" style="display:none;margin-bottom:var(--sp-3);">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">SSID (Network Name)</label>
                            <div style="position:relative;">
                                <i data-lucide="wifi" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrWifiSSID" class="search-input" style="padding-left:36px;" placeholder="MyNetwork" oninput="qrGenerate()">
                            </div>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Password</label>
                            <div style="position:relative;">
                                <i data-lucide="lock" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrWifiPass" class="search-input" style="padding-left:36px;" type="password" placeholder="Password" oninput="qrGenerate()">
                            </div>
                        </div>
                    </div>
                    <div class="flex gap-2">
                        <?php foreach(['WPA','WEP','nopass'] as $sec): ?>
                        <button class="case-btn" id="qrSec_<?=$sec?>" onclick="qrSetSecurity('<?=$sec?>')"><?=$sec?></button>
                        <?php endforeach; ?>
                    </div>
                </div>

                <!-- vCard fields -->
                <div id="qrVcardFields" style="display:none;margin-bottom:var(--sp-3);">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Full Name</label>
                            <div style="position:relative;">
                                <i data-lucide="user" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrVcName" class="search-input" style="padding-left:36px;" placeholder="Jane Doe" oninput="qrGenerate()">
                            </div>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Phone</label>
                            <div style="position:relative;">
                                <i data-lucide="phone" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrVcPhone" class="search-input" style="padding-left:36px;" placeholder="+1 555 000 0000" oninput="qrGenerate()">
                            </div>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Email</label>
                            <div style="position:relative;">
                                <i data-lucide="mail" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrVcEmail" class="search-input" style="padding-left:36px;" placeholder="jane@example.com" oninput="qrGenerate()">
                            </div>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Organization</label>
                            <div style="position:relative;">
                                <i data-lucide="building-2" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrVcOrg" class="search-input" style="padding-left:36px;" placeholder="Acme Inc." oninput="qrGenerate()">
                            </div>
                        </div>
                    </div>
                </div>

                <!-- UPI fields (hidden by default) -->
                <div id="qrUpiFields" style="display:none;margin-bottom:var(--sp-3);">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">
                                UPI ID (VPA) <span style="color:var(--danger);">*</span>
                            </label>
                            <div style="position:relative;">
                                <i data-lucide="at-sign" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrUpiId" class="search-input" style="padding-left:36px;" placeholder="yourname@bank"
                                    autocomplete="off" autocapitalize="off" spellcheck="false"
                                    oninput="qrValidateUpiId();qrGenerate()">
                            </div>
                            <p id="qrUpiIdError" style="display:none;color:var(--danger);font-size:11px;margin-top:4px;">
                                Enter a valid UPI ID, e.g. <code>name@bank</code>
                            </p>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Payee Name</label>
                            <div style="position:relative;">
                                <i data-lucide="user" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrUpiName" class="search-input" style="padding-left:36px;" placeholder="Jane Doe" maxlength="60" oninput="qrGenerate()">
                            </div>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Amount (optional)</label>
                            <div style="position:relative;">
                                <i data-lucide="indian-rupee" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrUpiAmount" type="number" min="0" step="0.01" inputmode="decimal"
                                    class="search-input" style="padding-left:36px;" placeholder="Leave blank — payer enters amount"
                                    oninput="qrGenerate()">
                            </div>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Note (optional)</label>
                            <div style="position:relative;">
                                <i data-lucide="message-square" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrUpiNote" class="search-input" style="padding-left:36px;" maxlength="50" placeholder="Payment for…" oninput="qrGenerate()">
                            </div>
                        </div>
                    </div>
                    <p style="font-size:11px;color:var(--muted);line-height:1.5;">
                        Scannable with any UPI app (GPay, PhonePe, Paytm, BHIM…). Leave amount blank to let the payer choose how much to pay.
                    </p>
                </div>

                <!-- WhatsApp fields -->
                <div id="qrWaFields" style="display:none;margin-bottom:var(--sp-3);">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">
                                WhatsApp Number (with country code) <span style="color:var(--danger);">*</span>
                            </label>
                            <div style="position:relative;">
                                <i data-lucide="phone" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrWaNumber" class="search-input" style="padding-left:36px;" placeholder="+14155552671" inputmode="tel"
                                    oninput="qrValidateWaNumber();qrGenerate()">
                            </div>
                            <p id="qrWaNumberError" style="display:none;color:var(--danger);font-size:11px;margin-top:4px;">Enter a full number with country code (7–15 digits)</p>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Pre-filled Message (optional)</label>
                            <div style="position:relative;">
                                <i data-lucide="message-circle" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrWaMsg" class="search-input" style="padding-left:36px;" maxlength="200" placeholder="Hi! I'd like to…" oninput="qrGenerate()">
                            </div>
                        </div>
                    </div>
                    <p style="font-size:11px;color:var(--muted);line-height:1.5;">Opens a WhatsApp chat with this number and message pre-filled — the scanner doesn't need you in their contacts.</p>
                </div>

                <!-- SMS fields -->
                <div id="qrSmsFields" style="display:none;margin-bottom:var(--sp-3);">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Phone Number <span style="color:var(--danger);">*</span></label>
                            <div style="position:relative;">
                                <i data-lucide="phone" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrSmsNumber" class="search-input" style="padding-left:36px;" placeholder="+15550001234" inputmode="tel" oninput="qrGenerate()">
                            </div>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Message (optional)</label>
                            <div style="position:relative;">
                                <i data-lucide="message-square" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrSmsMsg" class="search-input" style="padding-left:36px;" maxlength="160" placeholder="Text message…" oninput="qrGenerate()">
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Geo location fields -->
                <div id="qrGeoFields" style="display:none;margin-bottom:var(--sp-3);">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Latitude <span style="color:var(--danger);">*</span></label>
                            <div style="position:relative;">
                                <i data-lucide="map-pin" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrGeoLat" type="number" step="any" min="-90" max="90" class="search-input" style="padding-left:36px;" placeholder="28.6139" oninput="qrGenerate()">
                            </div>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Longitude <span style="color:var(--danger);">*</span></label>
                            <div style="position:relative;">
                                <i data-lucide="map-pin" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrGeoLon" type="number" step="any" min="-180" max="180" class="search-input" style="padding-left:36px;" placeholder="77.2090" oninput="qrGenerate()">
                            </div>
                        </div>
                    </div>
                    <p style="font-size:11px;color:var(--muted);line-height:1.5;">Opens the device's default maps app centered on this point when scanned. Tip: right-click a spot on Google Maps and copy the lat/long shown.</p>
                </div>

                <!-- Calendar event fields -->
                <div id="qrEventFields" style="display:none;margin-bottom:var(--sp-3);">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                        <div style="grid-column:1/-1;">
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Event Title <span style="color:var(--danger);">*</span></label>
                            <div style="position:relative;">
                                <i data-lucide="calendar" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrEvTitle" class="search-input" style="padding-left:36px;" maxlength="100" placeholder="Team Meeting" oninput="qrGenerate()">
                            </div>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Starts <span style="color:var(--danger);">*</span></label>
                            <input id="qrEvStart" type="datetime-local" class="search-input" oninput="qrGenerate()">
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Ends (optional)</label>
                            <input id="qrEvEnd" type="datetime-local" class="search-input" oninput="qrGenerate()">
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Location (optional)</label>
                            <div style="position:relative;">
                                <i data-lucide="map-pin" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrEvLocation" class="search-input" style="padding-left:36px;" maxlength="150" placeholder="Conference Room A" oninput="qrGenerate()">
                            </div>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Description (optional)</label>
                            <input id="qrEvDesc" class="search-input" maxlength="200" placeholder="Notes…" oninput="qrGenerate()">
                        </div>
                    </div>
                    <p style="font-size:11px;color:var(--muted);line-height:1.5;">Scanning offers to add this straight to the phone's calendar app.</p>
                </div>

                <!-- Crypto address fields -->
                <div id="qrCryptoFields" style="display:none;margin-bottom:var(--sp-3);">
                    <input type="hidden" id="qrCryptoCoin" value="btc">
                    <div class="flex gap-2 mb-3">
                        <button class="case-btn active" id="qrCoin_btc" onclick="qrSetCryptoCoin('btc')">
                            <i data-lucide="bitcoin" class="icon-sm"></i> Bitcoin
                        </button>
                        <button class="case-btn" id="qrCoin_eth" onclick="qrSetCryptoCoin('eth')">
                            <i data-lucide="gem" class="icon-sm"></i> Ethereum
                        </button>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-2">
                        <div style="grid-column:1/-1;">
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">
                                Wallet Address <span style="color:var(--danger);">*</span>
                            </label>
                            <div style="position:relative;">
                                <i data-lucide="wallet" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);width:15px;height:15px;color:var(--muted);pointer-events:none;"></i>
                                <input id="qrCryptoAddr" class="search-input" style="padding-left:36px;font-family:'DM Mono',monospace;font-size:12px!important;" placeholder="bc1q… or 0x…"
                                    autocomplete="off" autocapitalize="off" spellcheck="false"
                                    oninput="qrValidateCryptoAddr();qrGenerate()">
                            </div>
                            <p id="qrCryptoAddrError" style="display:none;color:var(--danger);font-size:11px;margin-top:4px;">That doesn't look like a valid address for the selected coin</p>
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Amount (optional)</label>
                            <input id="qrCryptoAmt" type="number" min="0" step="any" inputmode="decimal" class="search-input" placeholder="0.00" oninput="qrGenerate()">
                        </div>
                        <div>
                            <label class="font-bold" style="font-size:var(--fs-xs);color:var(--muted);display:block;margin-bottom:5px;">Label (optional, BTC only)</label>
                            <input id="qrCryptoLabel" class="search-input" maxlength="60" placeholder="Donation" oninput="qrGenerate()">
                        </div>
                    </div>
                    <p style="font-size:11px;color:var(--muted);line-height:1.5;">Leave amount blank to let the sender choose how much to send. Double-check the address — crypto payments cannot be reversed.</p>
                </div>

                <!-- Design options -->
                <div class="qr-design-panel">
                    <div class="qr-design-heading">
                        <div>
                            <div class="font-bold" style="font-size:var(--fs-sm);color:var(--ink);">Design Options</div>
                            <p>Build a branded code without losing scan quality.</p>
                        </div>
                        <i data-lucide="sliders-horizontal" style="width:18px;height:18px;color:var(--accent);"></i>
                    </div>

                    <details class="qr-design-section" open>
                        <summary>
                            <span class="qr-section-title"><i data-lucide="palette" class="icon-sm"></i> Colors &amp; Fill</span>
                            <span class="qr-section-note">color, gradient, opacity</span>
                        </summary>
                        <div class="qr-section-content">
                            <div class="grid grid-cols-2 gap-3">
                                <div>
                                    <label class="qr-control-label">Foreground</label>
                                    <div class="qr-color-control" id="qrFgWrap">
                                        <div class="color-swatch" id="qrFgSwatch" style="background:#000000;" onclick="document.getElementById('qrFgPicker').click()"></div>
                                        <input type="text" id="qrFgHex" value="#000000" maxlength="7" class="search-input qr-hex-input" oninput="qrSyncColor('fg')">
                                        <input type="color" id="qrFgPicker" value="#000000" style="position:absolute;opacity:0;pointer-events:none;width:0;height:0;" oninput="qrPickerSync('fg')">
                                    </div>
                                </div>
                                <div>
                                    <label class="qr-control-label">Background</label>
                                    <div class="qr-color-control" id="qrBgWrap">
                                        <div class="color-swatch" id="qrBgSwatch" style="background:#ffffff;border:1.5px solid #e5e7eb;" onclick="document.getElementById('qrBgPicker').click()"></div>
                                        <input type="text" id="qrBgHex" value="#FFFFFF" maxlength="7" class="search-input qr-hex-input" oninput="qrSyncColor('bg')">
                                        <input type="color" id="qrBgPicker" value="#ffffff" style="position:absolute;opacity:0;pointer-events:none;width:0;height:0;" oninput="qrPickerSync('bg')">
                                    </div>
                                </div>
                            </div>

                            <div class="qr-control-label qr-subheading">Foreground fill</div>
                            <div class="qr-segmented">
                                <button class="case-btn active" id="qrFill_solid" onclick="qrSetFill('solid')">
                                    <i data-lucide="paint-bucket" class="icon-sm"></i> Solid
                                </button>
                                <button class="case-btn" id="qrFill_gradient" onclick="qrSetFill('gradient')">
                                    <i data-lucide="blend" class="icon-sm"></i> Gradient
                                </button>
                                <button class="case-btn" id="qrFill_image" onclick="qrSetFill('image')">
                                    <i data-lucide="image" class="icon-sm"></i> Image
                                </button>
                            </div>

                            <div id="qrGradientColorWrap" class="qr-gradient-panel" style="display:none;">
                                <div class="qr-gradient-heading">
                                    <div>
                                        <strong>Gradient controls</strong>
                                        <span>Fine-tune the blend for a custom finish.</span>
                                    </div>
                                    <i data-lucide="sparkles" class="icon-sm"></i>
                                </div>
                                <label class="qr-control-label">End color</label>
                                <div class="qr-color-control" id="qrFg2Wrap">
                                    <div class="color-swatch" id="qrFg2Swatch" style="background:#2563EB;" onclick="document.getElementById('qrFg2Picker').click()"></div>
                                    <input type="text" id="qrFg2Hex" value="#2563EB" maxlength="7" class="search-input qr-hex-input" oninput="qrSyncColor('fg2')">
                                    <input type="color" id="qrFg2Picker" value="#2563eb" style="position:absolute;opacity:0;pointer-events:none;width:0;height:0;" oninput="qrPickerSync('fg2')">
                                </div>
                                <div class="qr-range-grid qr-range-grid--two">
                                    <div>
                                        <label class="qr-range-label">Direction <output id="qrGradientAngleLabel">135°</output></label>
                                        <input type="range" id="qrGradientAngle" min="0" max="360" value="135" step="1" oninput="document.getElementById('qrGradientAngleLabel').textContent=this.value+'°';qrGenerate()">
                                    </div>
                                    <div>
                                        <label class="qr-range-label">Overall opacity <output id="qrGradientOpacityLabel">100%</output></label>
                                        <input type="range" id="qrGradientOpacity" min="0.1" max="1" value="1" step="0.05" oninput="document.getElementById('qrGradientOpacityLabel').textContent=Math.round(this.value*100)+'%';qrGenerate()">
                                    </div>
                                </div>
                                <p class="qr-gradient-note"><i data-lucide="info" class="icon-sm"></i> The gradient flows across the whole QR code as one continuous fill. Overall opacity affects both colors, every module, and all corner markers.</p>
                            </div>

                            <div id="qrImageFillWrap" class="qr-gradient-panel qr-image-fill-panel" style="display:none;">
                                <div class="qr-gradient-heading">
                                    <div>
                                        <strong>Image fill</strong>
                                        <span>The image is blended inside the QR shapes, never placed behind the code.</span>
                                    </div>
                                    <i data-lucide="image-plus" class="icon-sm"></i>
                                </div>
                                <div class="qr-image-picker-row">
                                    <label class="qr-upload-button" for="qrImageInput">
                                        <i data-lucide="upload" class="icon-sm"></i> Choose image
                                    </label>
                                    <input type="file" id="qrImageInput" accept="image/png,image/jpeg,image/webp" onchange="qrHandleImageUpload(this)" style="display:none;">
                                    <button type="button" class="case-btn" id="qrImageClear" onclick="qrClearImage()" style="display:none;">
                                        <i data-lucide="x" class="icon-sm"></i> Remove
                                    </button>
                                </div>
                                <div id="qrImageFileStatus" class="qr-image-file-status">PNG, JPG, or WebP · up to 6 MB</div>
                                <div id="qrImagePreviewWrap" class="qr-image-preview-wrap" style="display:none;">
                                    <img id="qrImagePreview" alt="Selected QR image preview">
                                </div>
                                <div class="qr-range-grid qr-range-grid--two">
                                    <div>
                                        <label class="qr-range-label">Image opacity <output id="qrImageOpacityLabel">100%</output></label>
                                        <input type="range" id="qrImageOpacity" min="0.2" max="1" value="1" step="0.05" oninput="document.getElementById('qrImageOpacityLabel').textContent=Math.round(this.value*100)+'%';qrGenerate()">
                                    </div>
                                    <div>
                                        <label class="qr-range-label">Color blend <output id="qrImageTintLabel">35%</output></label>
                                        <input type="range" id="qrImageTint" min="0" max="0.8" value="0.35" step="0.05" oninput="document.getElementById('qrImageTintLabel').textContent=Math.round(this.value*100)+'%';qrGenerate()">
                                    </div>
                                </div>
                                <p class="qr-gradient-note"><i data-lucide="scan-line" class="icon-sm"></i> A tint keeps light parts of the image dark enough to scan. High error correction is recommended.</p>
                            </div>

                            <div class="qr-control-label qr-subheading">Quick palette</div>
                            <div class="flex gap-2 flex-wrap">
                                <button class="case-btn" onclick="qrApplyPreset('classic')">Classic</button>
                                <button class="case-btn" onclick="qrApplyPreset('ocean')">Ocean</button>
                                <button class="case-btn" onclick="qrApplyPreset('sunset')">Sunset</button>
                                <button class="case-btn" onclick="qrApplyPreset('forest')">Forest</button>
                            </div>
                        </div>
                    </details>

                    <details class="qr-design-section" open>
                        <summary>
                            <span class="qr-section-title"><i data-lucide="shapes" class="icon-sm"></i> Shape</span>
                            <span class="qr-section-note">modules &amp; corner markers</span>
                        </summary>
                        <div class="qr-section-content">
                            <div class="qr-control-label">Module shape</div>
                            <div class="flex gap-2 flex-wrap">
                                <button class="case-btn active" id="qrStyle_square" onclick="qrSetStyle('square')"><i data-lucide="square" class="icon-sm"></i> Square</button>
                                <button class="case-btn" id="qrStyle_rounded" onclick="qrSetStyle('rounded')"><i data-lucide="squircle" class="icon-sm"></i> Rounded</button>
                                <button class="case-btn" id="qrStyle_dots" onclick="qrSetStyle('dots')"><i data-lucide="circle" class="icon-sm"></i> Dots</button>
                                <button class="case-btn" id="qrStyle_diamond" onclick="qrSetStyle('diamond')"><i data-lucide="diamond" class="icon-sm"></i> Diamond</button>
                                <button class="case-btn" id="qrStyle_hex" onclick="qrSetStyle('hex')"><i data-lucide="hexagon" class="icon-sm"></i> Hex</button>
                            </div>
                            <div class="qr-control-label qr-subheading">Corner marker shape</div>
                            <div class="flex gap-2 flex-wrap">
                                <button class="case-btn active" id="qrEyeStyle_square" onclick="qrSetEyeStyle('square')"><i data-lucide="square" class="icon-sm"></i> Square</button>
                                <button class="case-btn" id="qrEyeStyle_rounded" onclick="qrSetEyeStyle('rounded')"><i data-lucide="squircle" class="icon-sm"></i> Rounded</button>
                                <button class="case-btn" id="qrEyeStyle_circle" onclick="qrSetEyeStyle('circle')"><i data-lucide="circle" class="icon-sm"></i> Circle</button>
                            </div>
                        </div>
                    </details>

                    <details class="qr-design-section">
                        <summary>
                            <span class="qr-section-title"><i data-lucide="settings-2" class="icon-sm"></i> Quality &amp; Size</span>
                            <span class="qr-section-note">reliability &amp; export size</span>
                        </summary>
                        <div class="qr-section-content">
                            <div class="grid grid-cols-2 gap-3">
                                <div>
                                    <label class="qr-control-label">Error correction</label>
                                    <select id="qrErrorLevel" class="search-input" onchange="qrSetErrorLevel(this.value)">
                                        <option value="L">Low — 7%</option>
                                        <option value="M">Medium — 15%</option>
                                        <option value="Q">Quartile — 25%</option>
                                        <option value="H" selected>High — 30%</option>
                                    </select>
                                </div>
                                <div>
                                    <label class="qr-control-label">Export size <output id="qrSizeLabel">300px</output></label>
                                    <input type="range" id="qrSizeRange" min="100" max="1200" value="300" step="50" oninput="document.getElementById('qrSizeLabel').textContent=this.value+'px';qrGenerate()">
                                </div>
                            </div>
                            <p class="qr-quality-note"><i data-lucide="shield-check" class="icon-sm"></i> High correction is recommended when using gradients, transparency, or decorative shapes.</p>
                        </div>
                    </details>
                </div>
            </div>

            <!-- RHS: Preview + Download -->
            <div class="glass-card" style="padding:var(--sp-4);display:flex;flex-direction:column;align-items:center;text-align:center;">
                <div class="font-bold mb-3" style="font-size:var(--fs-sm);color:var(--ink);width:100%;text-align:left;">Preview</div>

                <!-- Contrast / scannability warning -->
                <div id="qrContrastWarning" style="display:none;width:100%;margin-bottom:10px;padding:10px 12px;border-radius:10px;font-size:12px;font-weight:600;text-align:left;align-items:flex-start;gap:8px;"></div>

                <div class="qr-preview-box w-full mb-4" id="qrPreviewBox">
                    <div style="color:var(--muted);text-align:center;">
                        <i data-lucide="qr-code" style="width:48px;height:48px;opacity:.2;margin:0 auto 8px;display:block;"></i>
                        <p style="font-size:var(--fs-sm);">Enter content to generate QR code</p>
                    </div>
                </div>
                <!-- Download buttons -->
                <div id="qrDownloadBtns" style="display:none;width:100%;">
                    <div class="flex gap-2 justify-center flex-wrap">
                        <button onclick="qrDownload('svg')" class="btn-primary btn-success" style="flex:1;min-width:80px;max-width:120px;">
                            <i data-lucide="download" class="icon-sm"></i> SVG
                        </button>
                        <button onclick="qrDownload('png')" class="btn-primary" style="flex:1;min-width:80px;max-width:120px;">
                            <i data-lucide="image" class="icon-sm"></i> PNG
                        </button>
                        <button onclick="qrDownload('jpg')" class="btn-secondary" style="flex:1;min-width:80px;max-width:120px;">
                            <i data-lucide="image" class="icon-sm"></i> JPG
                        </button>
                    </div>
                    <p class="text-center mt-2" style="font-size:var(--fs-xs);color:var(--muted);">Downloads at <span id="qrDlSizeLabel">300</span>px resolution</p>
                </div>
            </div>
        </div>
    </div><!-- /page-qr -->

</div><!-- /page-wrap -->