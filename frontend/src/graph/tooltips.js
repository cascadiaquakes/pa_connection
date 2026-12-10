import tippy from "tippy.js";
import "tippy.js/dist/tippy.css";
import { createElement } from "../ui/dom.js";
import { resolveGridHeaderDefinition } from "./gridHeaderDefinitions.js";

function buildNodeTooltipContent(node) {
    const d = node.data();

    return createElement(document, "div", {}, [
        createElement(document, "div", { className: "cy-tooltip" }, [
            createElement(document, "div", {}, [
                createElement(document, "strong", {
                    text: d.orgName ?? "(no label)",
                }),
            ]),
        ]),
    ]);
}

function buildGridHeaderTooltipContent(node, menuDefinitions) {
    const data = node.data();
    const resolved = resolveGridHeaderDefinition(data, menuDefinitions);
    const label = resolved?.label || data.label || "(no label)";
    const title = resolved?.title || "Grid Header";
    const description = resolved?.categoryDefinition || resolved?.dimensionDefinition || "";

    const children = [
        createElement(document, "div", {}, [
            createElement(document, "strong", { text: label }),
        ]),
        createElement(document, "div", {
            className: "cy-tooltip-meta",
            text: title,
        }),
    ];

    if (description) {
        children.push(createElement(document, "div", { text: description }));
    }

    return createElement(document, "div", {}, [
        createElement(document, "div", { className: "cy-tooltip cy-tooltip-grid-header" }, children),
    ]);
}

function createTooltip(node, content, options = {}) {
    const ref = node.popperRef();

    return tippy(document.body, {
        getReferenceClientRect: ref.getBoundingClientRect,
        content,
        trigger: "manual",
        placement: "top",
        arrow: true,
        hideOnClick: false,
        interactive: false,
        appendTo: () => document.body,
        ...options,
    });
}

export function initGraphTooltips(cy) {
    const container = cy.container();
    const targets = 'node[isGrid != "true"], node[isGridHeader = "true"][isGrid = "true"]';
    let activeNode;
    let tip;

    function dismiss() {
        tip?.destroy();
        tip = null;
        activeNode = null;
    }

    cy.on("mouseover mousemove", targets, (evt) => {
        const node = evt.target;
        if (node === activeNode || evt.originalEvent?.buttons) return;
        dismiss();
        activeNode = node;
        if (node.data("isGridHeader") === "true") {
            const definitions = cy.scratch("_menuDefinitions") ?? {};
            tip = createTooltip(node, buildGridHeaderTooltipContent(node, definitions), {
                placement: "right",
                maxWidth: 320,
            });
        } else {
            tip = createTooltip(node, buildNodeTooltipContent(node));
        }
        tip.show();
    });

    cy.on("mouseout remove", targets, (evt) => {
        if (evt.target === activeNode) dismiss();
    });
    container.addEventListener("pointerleave", dismiss);
    cy.on("destroy", () => {
        container.removeEventListener("pointerleave", dismiss);
        dismiss();
    });
}
