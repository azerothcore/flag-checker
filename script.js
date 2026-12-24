function updateFlagOptions() {
    const mainCategory = document.getElementById("mainCategory").value;
    const flagDropdown = document.getElementById("flagOptions");

    flagDropdown.innerHTML = '';

    const options = flagCategories[mainCategory];
    
    options.forEach(option => {
        const opt = document.createElement("option");
        opt.value = option.value;
        opt.textContent = option.name;
        // `column: null` marks a field that is not an OR-able bitmask column.
        if (option.column !== null) {
            opt.dataset.column = option.column || option.value;
        }
        if (option.wiki) {
            opt.dataset.wiki = option.wiki;
        }
        flagDropdown.appendChild(opt);
    });

    updateWikiLink();
}

const WIKI_URL = "https://www.azerothcore.org/wiki/";

// Point the link at the wiki page, and the section, of the selected flag.
function updateWikiLink() {
    const link = document.getElementById("wikiLink");
    const selectedOption = document.getElementById("flagOptions").selectedOptions[0];
    const wiki = selectedOption ? selectedOption.dataset.wiki : undefined;

    link.hidden = !wiki;
    if (!wiki) {
        return;
    }

    link.href = WIKI_URL + wiki;
    link.textContent = `\u{1F517} ${wiki.split("#")[0]} documentation`;
}

window.onload = function() {
    updateFlagOptions();
    document.getElementById("flagOptions").addEventListener("change", updateWikiLink);
};

const immunityCommentFields = {
    SchoolMask:     { prefix: "school", strip: "SPELL_SCHOOL_MASK_" },
    DispelTypeMask: { prefix: "dispel", strip: "DISPEL_" },
    MechanicsMask:  { prefix: "mech",   strip: "MECHANIC_" },
};

// MechanicsMask reaches past 2^32, so masks are handled as BigInt throughout.
// A value is a whole number, written in decimal or, with 0x in front, in hexadecimal.
function parseBitmask(value) {
    const text = String(value).trim();
    if (!/^\d+$/.test(text) && !/^0x[0-9a-f]+$/i.test(text)) {
        return null;
    }
    return BigInt(text);
}

function toHex(value) {
    return `0x${value.toString(16).toUpperCase()}`;
}

// The position of a single bit, or null for a constant that covers several bits or none.
function bitPosition(bit) {
    if (bit === 0n || (bit & (bit - 1n)) !== 0n) {
        return null;
    }
    return bit.toString(2).length - 1;
}

function cell(row, text, className) {
    const td = row.insertCell();
    td.textContent = text;
    if (className) {
        td.className = className;
    }
    return td;
}

// The table of every flag of the selected field. A row is ticked when the value holds its flag.
function renderFlagTable() {
    const body = document.getElementById('flagTable').tBodies[0];
    const selectedFlags = flags[document.getElementById('flagOptions').value] || [];

    body.innerHTML = '';

    selectedFlags.forEach(flag => {
        const bit = BigInt(flag.bit);
        const position = bitPosition(bit);
        const row = body.insertRow();
        row.dataset.bit = bit.toString();

        const box = document.createElement('input');
        box.type = 'checkbox';
        box.disabled = bit === 0n;
        box.setAttribute('aria-label', flag.name);
        box.addEventListener('change', () => toggleFlag(bit, box.checked));
        row.insertCell().appendChild(box);

        cell(row, position === null ? '' : position);
        cell(row, bit.toString());
        cell(row, toHex(bit));
        cell(row, flag.name, 'name');

        // Anywhere on the row ticks it
        row.addEventListener('click', event => {
            if (event.target !== box && !box.disabled) {
                box.checked = !box.checked;
                toggleFlag(bit, box.checked);
            }
        });
    });

    checkFlags();
}

// Ticking a row adds its bits to the value, unticking takes them out.
function toggleFlag(bit, on) {
    const input = document.getElementById('flagInput');
    const current = parseBitmask(input.value) || 0n;
    const next = on ? current | bit : current & ~bit;
    input.value = next === 0n ? '' : next.toString();
    checkFlags();
}

// Write SQL into a code block in colours: `names`, numbers and operators.
function colourSql(code, text) {
    let last = 0;
    for (const match of text.matchAll(/(`[^`]*`)|(\b(?:0x[0-9A-Fa-f]+|\d+)\b)|([|&~=()])/g)) {
        const span = document.createElement('span');
        span.className = match[1] ? 'sql-name' : match[2] ? 'sql-number' : 'sql-operator';
        span.textContent = match[0];
        code.append(text.slice(last, match.index), span);
        last = match.index + match[0].length;
    }
    code.append(text.slice(last));
}

// A snippet in a code block, with a button that copies it.
function addSnippet(list, label, text) {
    const snippet = document.createElement('div');
    snippet.className = 'snippet';

    const title = document.createElement('span');
    title.textContent = label;

    const code = document.createElement('pre');
    colourSql(code.appendChild(document.createElement('code')), text);

    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'copy';
    copy.textContent = 'Copy';
    copy.addEventListener('click', () => {
        navigator.clipboard.writeText(text).then(() => {
            copy.textContent = 'Copied';
            setTimeout(() => { copy.textContent = 'Copy'; }, 1500);
        });
    });

    snippet.append(title, copy, code);
    list.appendChild(snippet);
}

// Runs on every change of the value or of the selected field: there is no button to press.
function checkFlags() {
    const flagDropdown = document.getElementById('flagOptions');
    const selectedOption = flagDropdown.selectedOptions[0];
    const selectedCategory = flagDropdown.value;
    const selectedFlags = flags[selectedCategory] || [];
    const typed = document.getElementById('flagInput').value.trim();
    const inputFlag = parseBitmask(typed);

    const inputValueDisplay = document.getElementById('inputValueDisplay');
    const flagList = document.getElementById('flagList');
    const combinedList = document.getElementById('combinedList');
    const message = document.getElementById('inputMessage');
    const rows = document.getElementById('flagTable').tBodies[0].rows;

    // Drop the previous result before anything can bail out, so a rejected
    // input never leaves a stale list on screen.
    inputValueDisplay.textContent = '';
    flagList.innerHTML = '';
    combinedList.innerHTML = '';
    message.hidden = true;

    const value = inputFlag === null ? 0n : inputFlag;

    document.getElementById('currentValueText').textContent = `Current bitmask: ${value} (${toHex(value)})`;

    // A flag counts as set only when every one of its bits is present. A few
    // AzerothCore constants cover more than one bit, e.g.
    // SPELL_ATTR0_CU_FORCE_AURA_SAVING = 0x20000800.
    const isSet = bit => bit !== 0n && (value & bit) === bit;

    for (const row of rows) {
        const set = isSet(BigInt(row.dataset.bit));
        row.classList.toggle('set', set);
        row.cells[0].firstChild.checked = set;
    }

    if (typed !== '' && inputFlag === null) {
        message.textContent = 'Enter a whole number, such as 12345 or 0x3039.';
        message.hidden = false;
        return;
    }

    if (value === 0n) {
        return;
    }

    inputValueDisplay.textContent = `Flags included for bitmask value: ${value} (${toHex(value)})`;

    const flagsIncluded = selectedFlags.filter(flag => isSet(BigInt(flag.bit)));

    // Whatever is left over has no name in this category.
    let unknownBits = value;
    selectedFlags.forEach(flag => { unknownBits &= ~BigInt(flag.bit); });

    flagsIncluded.forEach(flag => {
        const row = flagList.insertRow();
        cell(row, flag.bit);
        cell(row, flag.name, 'name');
    });

    if (flagsIncluded.length === 0) {
        cell(flagList.insertRow(), 'No flags found', 'name');
    }

    if (unknownBits !== 0n) {
        const row = flagList.insertRow();
        row.className = 'unknown';
        cell(row, unknownBits.toString());
        cell(row, `unknown bits (${toHex(unknownBits)})`, 'name');
    }

    if (flagsIncluded.length === 0) {
        return;
    }

    const commentField = immunityCommentFields[selectedCategory];

    // The flags as a spaced list: 1 | 8 | 16
    const flagNames = flagsIncluded.map(flag => flag.bit).join(' | ');

    const flagHeader = document.createElement('h4');
    flagHeader.textContent = 'Add/Remove the listed flags';
    combinedList.appendChild(flagHeader);

    // creature_immunities Comment entry, e.g. mech=0x4D02440A(CHARM|DISARM|...)
    if (commentField) {
        const shortNames = flagsIncluded.map(flag =>
            flag.name.startsWith(commentField.strip)
                ? flag.name.slice(commentField.strip.length)
                : flag.name
        );
        addSnippet(combinedList, 'Comment', `${commentField.prefix}=${toHex(value)}(${shortNames.join('|')})`);
    }

    // The dropdown carries the real database column, which is not always the
    // key used to look the flag table up.
    const column = selectedOption ? selectedOption.dataset.column : undefined;
    if (!column) {
        return;
    }

    addSnippet(combinedList, 'Add', `\`${column}\` = \`${column}\` | ${flagNames}`);
    addSnippet(combinedList, 'Remove', `\`${column}\` = \`${column}\` & ~(${flagNames})`);
}

// The small window with the value shows while the field it is typed in is out of sight.
// Its button goes back to that field.
new IntersectionObserver(([field]) => {
    document.getElementById('currentValue').hidden = field.isIntersecting;
}).observe(document.getElementById('flagInput'));
document.getElementById('currentValueTop').addEventListener('click', () => {
    document.getElementById('flagInput').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// The table follows the selected field, the result follows the value.
document.getElementById('mainCategory').addEventListener('change', renderFlagTable);
document.getElementById('flagOptions').addEventListener('change', renderFlagTable);
document.getElementById('flagInput').addEventListener('input', checkFlags);
window.addEventListener('load', renderFlagTable);
