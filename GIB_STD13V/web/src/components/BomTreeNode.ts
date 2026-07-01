// @ts-nocheck — G6 自訂節點組件（BOM 樹狀節點）
// 照資金流向圖範例模式：Rect 基底 + 多文字圖層 + 進度條 + 收合按鈕

import { Rect as GRect, Text as GText } from "@antv/g";
import {
  Badge,
  CommonEvent,
  ExtensionCategory,
  Rect,
  register,
} from "@antv/g6";

export const COLORS = {
  "01": "#22c55e",
  "02": "#9ca3af",
  "03": "#3b82f6",
  "04": "#eab308",
  "05": "#a855f7",
};
export const GREY = "#CED4D9";
export const GREY_COLOR = GREY;

export const CONVERT_LABELS: Record<string, string> = {
  "01": "完全折合",
  "02": "不予折合",
  "03": "替代料",
  "04": "副產品",
  "05": "AI試算",
};

class BomTreeNode extends Rect {
  get data() {
    return this.context.model.getNodeLikeDatum(this.id);
  }

  get childrenData() {
    return this.context.model.getChildrenData(this.id);
  }

  getLabelStyle(attributes) {
    const [width, height] = this.getSize(attributes);
    return {
      x: -width / 2 + 10,
      y: -height / 2 + 14,
      text: this.data.name,
      fontSize: 12,
      fontWeight: "bold",
      fill: "#000",
      opacity: 0.9,
    };
  }

  getSubStyle(attributes) {
    const [width, height] = this.getSize(attributes);
    return {
      x: -width / 2 + 10,
      y: -height / 2 + 32,
      text: this.data.sub ?? "",
      fontSize: 10,
      fill: "#666",
      opacity: 0.75,
    };
  }

  drawSubShape(attributes, container) {
    const subStyle = this.getSubStyle(attributes);
    this.upsert("sub", GText, subStyle, container);
  }

  getPriceStyle(attributes) {
    const [width, height] = this.getSize(attributes);
    return {
      x: -width / 2 + 10,
      y: height / 2 - 8,
      text: this.data.label,
      fontSize: 14,
      fill: "#000",
      opacity: 0.85,
    };
  }

  drawPriceShape(attributes, container) {
    this.upsert("price", GText, this.getPriceStyle(attributes), container);
  }

  getCurrencyStyle(attributes) {
    const [, height] = this.getSize(attributes);
    const priceBounds = this.shapeMap["price"]?.getLocalBounds();
    return {
      x: (priceBounds?.max[0] ?? 0) + 4,
      y: height / 2 - 8,
      text: this.data.currency ?? "",
      fontSize: 12,
      fill: "#000",
      opacity: 0.75,
    };
  }

  drawCurrencyShape(attributes, container) {
    this.upsert("currency", GText, this.getCurrencyStyle(attributes), container);
  }

  getPercentStyle(attributes) {
    const [width, height] = this.getSize(attributes);
    return {
      x: width / 2 - 4,
      y: height / 2 - 8,
      text: `${((Number(this.data.rate) || 0) * 100).toFixed(1)}%`,
      fontSize: 12,
      textAlign: "right",
      fill: COLORS[this.data.status] ?? "#666",
    };
  }

  drawPercentShape(attributes, container) {
    this.upsert("percent", GText, this.getPercentStyle(attributes), container);
  }

  getCollapseStyle(attributes) {
    if (this.childrenData.length === 0) return false;
    const { collapsed } = attributes;
    const [width] = this.getSize(attributes);
    return {
      backgroundFill: "#fff",
      backgroundHeight: 16,
      backgroundLineWidth: 1,
      backgroundRadius: 0,
      backgroundStroke: GREY,
      backgroundWidth: 16,
      cursor: "pointer",
      fill: GREY,
      fontSize: 16,
      text: collapsed ? "+" : "-",
      textAlign: "center",
      textBaseline: "middle",
      x: width / 2,
      y: 0,
    };
  }

  drawCollapseShape(attributes, container) {
    const style = this.getCollapseStyle(attributes);
    if (!style) return;
    const btn = this.upsert("collapse", Badge, style, container);
    if (btn && !Reflect.has(btn, "__bind__")) {
      Reflect.set(btn, "__bind__", true);
      btn.addEventListener(CommonEvent.CLICK, () => {
        const { collapsed } = this.attributes;
        const g = this.context.graph;
        if (collapsed) g.expandElement(this.id);
        else g.collapseElement(this.id);
      });
    }
  }

  getBarStyle(attributes) {
    const { radius } = attributes;
    const rate = this.data.rate ?? 0;
    const color = COLORS[this.data.status] ?? GREY;
    const [width, height] = this.getSize(attributes);
    return {
      x: -width / 2,
      y: height / 2 - 4,
      width,
      height: 4,
      radius: [0, 0, radius, radius],
      fill: `linear-gradient(to right, ${color} ${rate * 100}%, ${GREY} ${rate * 100}%)`,
    };
  }

  drawBarShape(attributes, container) {
    this.upsert("bar", GRect, this.getBarStyle(attributes), container);
  }

  getKeyStyle(attributes) {
    const keyStyle = super.getKeyStyle(attributes);
    const stroke = COLORS[this.data.status] ?? GREY;
    return { ...keyStyle, fill: "#fff", lineWidth: 1, stroke };
  }

  render(attributes = this.parsedAttributes, container) {
    super.render(attributes, container);
    this.drawSubShape(attributes, container);
    this.drawPriceShape(attributes, container);
    this.drawCurrencyShape(attributes, container);
    this.drawPercentShape(attributes, container);
    this.drawBarShape(attributes, container);
    this.drawCollapseShape(attributes, container);
  }
}

register(ExtensionCategory.NODE, "bom-tree-node", BomTreeNode);

export default BomTreeNode;
