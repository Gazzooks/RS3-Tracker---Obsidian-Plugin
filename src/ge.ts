import { App, Modal, Notice, Setting } from 'obsidian';
import { requestUrl } from 'obsidian';

export class RS3ItemSearchModal extends Modal {
	result: string;
	onSubmit: (result: string) => void;
	title: string;

	constructor(app: App, title: string, onSubmit: (result: string) => void) {
		super(app);
		this.title = title;
		this.onSubmit = onSubmit;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.createEl('h2', { text: this.title });

		new Setting(contentEl)
			.setName('Item Name')
			.addText((text) =>
				text.onChange((value) => {
					this.result = value;
				})
				.inputEl.addEventListener('keypress', (e) => {
					if (e.key === 'Enter') {
						this.close();
						this.onSubmit(this.result);
					}
				})
			);

		new Setting(contentEl)
			.addButton((btn) =>
				btn
					.setButtonText('Search')
					.setCta()
					.onClick(() => {
						this.close();
						this.onSubmit(this.result);
					})
			);
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}
}

export async function fetchGEPrice(itemName: string) {
	if (!itemName) return;
	
	new Notice(`Fetching GE price for ${itemName}...`);
	
	// Format for the API (replace spaces with %20 or ensure exact casing as API is somewhat strict)
	const encodedItemName = encodeURIComponent(itemName);
	const url = `https://api.weirdgloop.org/exchange/history/rs/latest?name=${encodedItemName}`;
	
	try {
		const response = await requestUrl({ url: url, method: 'GET' });
		
		if (response.status !== 200) {
			new Notice(`Failed to fetch price. Could not find item: ${itemName}`);
			return;
		}
		
		const data = response.json;
		const itemKey = Object.keys(data)[0];
		
		if (itemKey && data[itemKey]) {
			const priceInfo = data[itemKey];
			const price = priceInfo.price.toLocaleString();
			new Notice(`${itemKey}: ${price} gp`, 0); // 0 duration makes it stay until clicked
		} else {
			new Notice(`Could not find GE data for: ${itemName}`);
		}
		
	} catch (error) {
		console.error("GE Fetch Error:", error);
		new Notice(`Error fetching price for ${itemName}. See console.`);
	}
}

export async function calculateGeProfit(inputString: string) {
	if (!inputString) return;

	// Regex to extract an optional number at the start, followed by the item name
	// E.g., "1000 Noxious scythe" -> amount: 1000, itemName: "Noxious scythe"
	// "Noxious scythe" -> amount: 1, itemName: "Noxious scythe"
	const match = inputString.trim().match(/^([\d,kKmMbB]+)?\s*(.+)$/);
	
	if (!match) {
		new Notice("Invalid input format. Use: [Amount] [Item Name]");
		return;
	}

	let amountStr = match[1] || "1";
	let itemName = match[2].trim();

	// Handle k, m, b suffixes (e.g., 10k, 1.5m)
	amountStr = amountStr.toLowerCase().replace(/,/g, '');
	let parsedAmount = parseFloat(amountStr);
	if (amountStr.endsWith('k')) parsedAmount *= 1000;
	if (amountStr.endsWith('m')) parsedAmount *= 1000000;
	if (amountStr.endsWith('b')) parsedAmount *= 1000000000;

	if (isNaN(parsedAmount) || parsedAmount <= 0) {
		parsedAmount = 1;
	}

	new Notice(`Calculating profit for ${parsedAmount.toLocaleString()} x ${itemName}...`);

	const encodedItemName = encodeURIComponent(itemName);
	const url = `https://api.weirdgloop.org/exchange/history/rs/latest?name=${encodedItemName}`;

	try {
		const response = await requestUrl({ url: url, method: 'GET' });
		
		if (response.status !== 200) {
			new Notice(`Failed to fetch price. Could not find item: ${itemName}`);
			return;
		}
		
		const data = response.json;
		const itemKey = Object.keys(data)[0];
		
		if (itemKey && data[itemKey]) {
			const unitPrice = data[itemKey].price;
			const totalProfit = unitPrice * parsedAmount;
			new Notice(`📈 Profit Calculation:\n${parsedAmount.toLocaleString()} x ${itemKey}\nUnit: ${unitPrice.toLocaleString()} gp\nTotal: ${totalProfit.toLocaleString()} gp`, 0);
		} else {
			new Notice(`Could not find GE data for: ${itemName}`);
		}
		
	} catch (error) {
		console.error("GE Profit Fetch Error:", error);
		new Notice(`Error calculating profit for ${itemName}. See console.`);
	}
}
