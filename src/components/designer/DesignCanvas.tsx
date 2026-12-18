import React, { useEffect, useRef, useState } from "react";
import { useDesignCanvas } from "@/hooks/useDesignCanvas";
import { useCanvasDrawing } from "@/hooks/useCanvasDrawing";
import { useCanvasShapes } from "@/hooks/useCanvasShapes";
import { useCanvasText } from "@/hooks/useCanvasText";
import { useCanvasImage } from "@/hooks/useCanvasImage";
import { useTemplates, type Template } from "@/hooks/useTemplates";
import { useCollageFrames } from "@/hooks/useCollageFrames";
import { useCanvasHistory } from "@/hooks/useCanvasHistory";
import { useCanvasFilters } from "@/hooks/useCanvasFilters";
import { useCanvasGuides } from "@/hooks/useCanvasGuides";
import { Templates } from "./Templates";
import { useCatalog, type CatalogProduct, type CatalogVariant } from "@/hooks/useCatalog";
import {
  catalogToTemplate,
  getProductParams,
  type DesignSides,
  type SideSnapshot,
} from "@/lib/catalogTemplate";
import { ShapeLibrary } from "./ShapeLibrary";
import { SuggestedDesigns, SuggestedDesign } from "./SuggestedDesigns";
import { CollageTemplates, CollageLayout } from "./collage/CollageTemplates";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CanvasTopbar } from "./CanvasTopbar";
import { ThreeDView } from "./ThreeDView";
import { Measurements } from "./Measurements";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Group, FabricObject, Textbox, Rect, Circle, Canvas as FabricCanvas } from "fabric";
import ThreeDCanvas from "./ThreeDCanvas";

export { type ActiveTool } from "./Toolbar";

interface CustomFabricObject extends FabricObject {
  data?: {
    isMockup?: boolean;
    productType?: string;
  };
  id?: string;
  name?: string;
}

interface CustomGroup extends Group {
  data?: {
    isMockup?: boolean;
    productType?: string;
  };
  id?: string;
  name?: string;
}

interface DesignCanvasProps {
  onCanvasReady?: (canvas: FabricCanvas | null) => void;
  onMeasurementsChange?: (measurements: Record<string, number>) => void;
  onProductTypeChange?: (productType: string) => void;
  activeTool?: string;
  onToolChange?: (tool: string) => void;
  drawingColor?: string;
  mockupColor?: string;
  onMockupColorChange?: (color: string) => void;
  currentMockup?: any;
  collageGutter?: number;
  onCollageGutterChange?: (value: number) => void;
  collageCornerRadius?: number;
  onCollageCornerRadiusChange?: (value: number) => void;
  collageBackgroundColor?: string;
  onCollageBackgroundColorChange?: (color: string) => void;
  onCollageBackgroundImageUpload?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onReplaceSelectedFrame?: () => void;
  onSwapFrames?: () => void;
  canSwapFrames?: boolean;
  onOpenCollageTemplates?: () => void;
  zoom?: number;
  onZoomChange?: (zoom: number) => void;
  isPanMode?: boolean;
  onPanModeToggle?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onCanvasSizeChange?: (width: number, height: number) => void;
  onExport?: (format: string, quality: number, transparent: boolean) => void;
  currentCanvasSize?: { width: number; height: number };
}

declare global {
  interface Window {
    designCanvasAPI?: {
      handleToolClick: (tool: string) => void;
      handleAddText: () => void;
      handleImageUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
      handleEmblemSelect: (emblem: any) => void;
      handleSuggestedDesignSelect: (design: SuggestedDesign, mode: "add" | "replace") => void;
      setIsShapeLibraryOpen: (open: boolean) => void;
      setIsSuggestedDesignsOpen: (open: boolean) => void;
      setIsTemplateDrawerOpen: (open: boolean) => void;
      setIsPreviewSheetOpen: (open: boolean) => void;
      applyTemplate: (template: any) => void;
      getSides: () => DesignSides | null;
      templates: any[];
      currentMockup: any;
    };
  }
}

type Side = "front" | "back";
type CatalogSelection = { product: CatalogProduct; variant: CatalogVariant };

const takeSnapshot = (canvas: FabricCanvas): SideSnapshot => {
  const json = canvas.toObject(["data", "name", "id"]);
  return {
    json,
    image: canvas.toDataURL({ format: "png", quality: 0.8, multiplier: 2 }),
    hasContent: (json.objects ?? []).some((o: any) => !o.data?.isMockup),
  };
};

export const DesignCanvas: React.FC<DesignCanvasProps> = ({
  onCanvasReady,
  onMeasurementsChange,
  onProductTypeChange,
  activeTool = "select",
  onToolChange,
  drawingColor: externalDrawingColor,
  mockupColor: externalMockupColor,
  onMockupColorChange,
  currentMockup: externalCurrentMockup,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [internalDrawingColor, setInternalDrawingColor] = useState("#000000");
  const [internalMockupColor, setInternalMockupColor] = useState("#cccccc");
  const drawingColor = externalDrawingColor || internalDrawingColor;
  const mockupColor = externalMockupColor || internalMockupColor;
  const setMockupColor = onMockupColorChange || setInternalMockupColor;

  const [activeMockupObject, setActiveMockupObject] = useState<
    CustomFabricObject | CustomGroup | null
  >(null);
  const [isShapeLibraryOpen, setIsShapeLibraryOpen] = useState<boolean>(false);
  const [isSuggestedDesignsOpen, setIsSuggestedDesignsOpen] = useState<boolean>(false);
  const [isCollageTemplatesOpen, setIsCollageTemplatesOpen] = useState<boolean>(false);
  const [isPreviewSheetOpen, setIsPreviewSheetOpen] = useState<boolean>(false);

  const { fabricCanvas, initCanvas, setDesignSize, designSize, refreshDisplaySize } =
    useDesignCanvas();
  const { addShape, addEmblem } = useCanvasShapes(fabricCanvas);
  const { addText } = useCanvasText(fabricCanvas);
  const { handleImageUpload } = useCanvasImage(fabricCanvas);
  const collageFrames = useCollageFrames(fabricCanvas);
  const canvasHistory = useCanvasHistory(fabricCanvas);
  const [zoom, setZoom] = useState(1);

  const handleZoomChange = (newZoom: number) => {
    if (!fabricCanvas) return;
    setZoom(newZoom);
    fabricCanvas.setZoom(newZoom);
    fabricCanvas.renderAll();
  };
  const canvasFilters = useCanvasFilters(fabricCanvas);
  const canvasGuides = useCanvasGuides(fabricCanvas);

  const {
    templates,
    isTemplateDrawerOpen,
    setIsTemplateDrawerOpen,
    applyTemplate,
    currentMockup,
    changeMockupColor,
  } = useTemplates(fabricCanvas, setActiveMockupObject, mockupColor);

  const { data: catalogProducts, isError: catalogFailed } = useCatalog();
  const productLoadedFor = useRef<FabricCanvas | null>(null);

  // Front/back state: the saved design of each side lives in sidesRef
  const [side, setSide] = useState<Side>("front");
  const [switching, setSwitching] = useState(false);
  const [selection, setSelection] = useState<CatalogSelection | null>(null);
  const sidesRef = useRef<{ front?: SideSnapshot; back?: SideSnapshot }>({});
  const sideRef = useRef<Side>("front");

  const changeSide = (next: Side) => {
    sideRef.current = next;
    setSide(next);
  };

  // Start a new product: clears both sides
  const startProduct = (tpl: Template, picked: CatalogSelection | null) => {
    applyTemplate(tpl);
    sidesRef.current = {};
    changeSide("front");
    setSelection(picked);
    onProductTypeChange?.(tpl.productType);
    setTimeout(refreshDisplaySize, 350);
  };

  // loadFromJSON drops the dashed print-area guides, so add them back
  const restoreGuides = (canvas: FabricCanvas) => {
    const mockup: any = canvas.getObjects().find((o: any) => o.data?.isMockup);
    (mockup?.data?.designAreas ?? []).forEach((area: any) => {
      const guide = new Rect({
        left: area.x,
        top: area.y,
        width: area.width,
        height: area.height,
        fill: "transparent",
        stroke: "#94a3b8",
        strokeWidth: 1,
        strokeDashArray: [6, 6],
        selectable: false,
        evented: false,
        excludeFromExport: true,
      });
      Object.assign(guide, { name: "design_area_overlay", id: `design_area_${area.id}` });
      canvas.add(guide);
    });
    setActiveMockupObject(mockup ?? null);
    canvas.renderAll();
  };

  const switchSide = async (next: Side) => {
    if (!fabricCanvas || !selection || next === side || switching) return;
    setSwitching(true);
    try {
      sidesRef.current[side] = takeSnapshot(fabricCanvas);
      const saved = sidesRef.current[next];
      if (saved) {
        await fabricCanvas.loadFromJSON(saved.json);
        restoreGuides(fabricCanvas);
      } else {
        const tpl = catalogToTemplate(
          selection.product,
          selection.variant,
          fabricCanvas.getWidth(),
          fabricCanvas.getHeight(),
          next,
        );
        await applyTemplate(tpl, true);
      }
      changeSide(next);
      setTimeout(refreshDisplaySize, 100);
    } catch (err) {
      console.error("Failed to switch side:", err);
      toast.error("Couldn't switch sides. Please try again.");
    } finally {
      setSwitching(false);
    }
  };

  // Used by checkout: the current side plus the other side if it was visited
  const getSides = (): DesignSides | null => {
    if (!fabricCanvas) return null;
    const all: { front?: SideSnapshot; back?: SideSnapshot } = {
      ...sidesRef.current,
      [sideRef.current]: takeSnapshot(fabricCanvas),
    };
    if (!all.front) return null;
    return { front: all.front, back: all.back ?? null };
  };

  useEffect(() => {
    const cleanup = initCanvas(canvasRef as any);
    const { catalogItem, templateId, designId } = getProductParams();
    if (!catalogItem && !templateId && !designId) {
      setIsTemplateDrawerOpen(true);
    }
    return () => {
      if (typeof cleanup === "function") {
        cleanup();
      }
    };
  }, [initCanvas]);

  useEffect(() => {
    if (onCanvasReady) {
      onCanvasReady(fabricCanvas);
    }
  }, [fabricCanvas, onCanvasReady]);

  useCanvasDrawing(fabricCanvas, activeTool === "draw", drawingColor);

  useEffect(() => {
    if (currentMockup && changeMockupColor) {
      changeMockupColor(mockupColor, false);
    }
  }, [mockupColor, currentMockup, changeMockupColor]);

  const handleToolClick = (tool: string) => {
    onToolChange?.(tool);
    if (fabricCanvas && (tool === "rectangle" || tool === "circle")) {
      addShape(tool as any, drawingColor);
    }
  };

  const handleAddText = () => {
    if (fabricCanvas) {
      addText(drawingColor);
    }
  };

  const handleEmblemSelect = (emblem: any) => {
    if (fabricCanvas) {
      addEmblem(emblem, drawingColor);
      toast.success(`${emblem.name} added to canvas!`);
    }
  };

  const handleSuggestedDesignSelect = (design: SuggestedDesign, mode: "add" | "replace") => {
    if (!fabricCanvas) return;

    if (mode === "replace") {
      const activeTemplate = templates.find(
        (t) =>
          currentMockup && (currentMockup as CustomFabricObject).name === `${t.productType}_mockup`,
      );
      if (activeTemplate && currentMockup) {
        fabricCanvas.getObjects().forEach((obj) => {
          if (obj !== currentMockup) {
            fabricCanvas.remove(obj);
          }
        });
      }
    }

    design.elements.forEach((element) => {
      let fabricObject: FabricObject | null = null;

      if (element.type === "text") {
        fabricObject = new Textbox(element.content, {
          left: element.position.x,
          top: element.position.y,
          ...element.style,
        });
      } else if (element.type === "shape") {
        if (element.content === "rectangle") {
          fabricObject = new Rect({
            left: element.position.x,
            top: element.position.y,
            ...element.style,
          });
        } else if (element.content === "circle") {
          fabricObject = new Circle({
            left: element.position.x,
            top: element.position.y,
            ...element.style,
          });
        }
      }

      if (fabricObject) {
        fabricCanvas.add(fabricObject);
      }
    });

    fabricCanvas.renderAll();
    toast.success(`${design.name} ${mode === "add" ? "added to" : "applied to"} canvas!`);
  };

  // Functions used by the sidebar and the designer page
  useEffect(() => {
    if (fabricCanvas) {
      (window as any).designCanvasAPI = {
        handleToolClick,
        handleAddText,
        handleImageUpload,
        handleEmblemSelect,
        handleSuggestedDesignSelect,
        setIsShapeLibraryOpen,
        setIsSuggestedDesignsOpen,
        setIsTemplateDrawerOpen,
        setIsCollageTemplatesOpen,
        setIsPreviewSheetOpen,
        applyTemplate,
        getSides,
        templates,
        currentMockup: externalCurrentMockup || currentMockup,
      };
    }
  }, [fabricCanvas, templates, currentMockup, externalCurrentMockup]);

  // Product chosen on the Collection page (?catalogItem=17 or ?template=hoodie-classic)
  useEffect(() => {
    if (!fabricCanvas || productLoadedFor.current === fabricCanvas) return;
    const { catalogItem, templateId } = getProductParams();
    if (!catalogItem && !templateId) return;

    if (templateId) {
      productLoadedFor.current = fabricCanvas;
      const tpl = templates.find((t) => t.id === templateId);
      if (tpl) {
        startProduct(tpl, null);
      } else {
        setIsTemplateDrawerOpen(true);
      }
      return;
    }

    if (catalogFailed) {
      productLoadedFor.current = fabricCanvas;
      toast.error("Couldn't load that product. Pick one below.");
      setIsTemplateDrawerOpen(true);
      return;
    }
    if (!catalogProducts) return;

    productLoadedFor.current = fabricCanvas;
    for (const product of catalogProducts) {
      const variant = product.variants.find((v) => v.item_no === catalogItem);
      if (variant) {
        const tpl = catalogToTemplate(product, variant, fabricCanvas.getWidth(), fabricCanvas.getHeight());
        startProduct(tpl, { product, variant });
        return;
      }
    }
    toast.error("Couldn't find that product. Pick one below.");
    setIsTemplateDrawerOpen(true);
  }, [fabricCanvas, catalogProducts, catalogFailed, templates]);

  return (
    <div className="w-full h-full flex flex-col">
      <CanvasTopbar
        zoom={zoom}
        onZoomChange={handleZoomChange}
        isPanMode={false}
        onPanModeToggle={() => {}}
        canUndo={canvasHistory.canUndo}
        canRedo={canvasHistory.canRedo}
        onUndo={canvasHistory.undo}
        onRedo={canvasHistory.redo}
        onCanvasSizeChange={setDesignSize}
        onExport={() => {}}
        currentCanvasSize={designSize}
      />

      {selection && (
        <div className="mt-3 flex justify-center">
          <div className="inline-flex rounded-full border border-border bg-card p-1">
            {(["front", "back"] as const).map((s) => (
              <button
                key={s}
                type="button"
                disabled={switching}
                onClick={() => switchSide(s)}
                className={cn(
                  "rounded-full px-5 py-1.5 text-sm font-medium capitalize transition-colors disabled:opacity-60",
                  side === s
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1 min-h-[420px] md:min-h-[500px] w-full border border-border rounded-2xl bg-muted/20 [background-image:radial-gradient(hsl(0_0%_100%/0.07)_1px,transparent_1px)] [background-size:20px_20px] relative flex items-center justify-center p-4 mt-4 overflow-hidden">
        <canvas
          ref={canvasRef}
          className="shadow-lg shrink-0"
      />
      </div>

      <div className="hidden md:grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <div className="h-[450px]">
          <ThreeDCanvas
            canvasData={fabricCanvas?.toDataURL({
              format: "png",
              quality: 0.8,
              multiplier: 1,
            })}
            productType={activeMockupObject?.data?.productType}
          />
        </div>

        <Measurements
          onMeasurementsChange={onMeasurementsChange || (() => {})}
        />
      </div>

      <Templates
        open={isTemplateDrawerOpen}
        onOpenChange={setIsTemplateDrawerOpen}
        templates={templates}
        collection={catalogProducts ?? []}
        onCollectionSelect={(product, variant) => {
          const tpl = catalogToTemplate(
            product,
            variant,
            fabricCanvas?.getWidth() ?? 1080,
            fabricCanvas?.getHeight() ?? 1080,
          );
          startProduct(tpl, { product, variant });
        }}
        onTemplateSelect={(template) => startProduct(template, null)}
      />

      <ShapeLibrary
        open={isShapeLibraryOpen}
        onOpenChange={setIsShapeLibraryOpen}
        onEmblemSelect={handleEmblemSelect}
      />

      <SuggestedDesigns
        open={isSuggestedDesignsOpen}
        onOpenChange={setIsSuggestedDesignsOpen}
        onDesignSelect={handleSuggestedDesignSelect}
      />

      <CollageTemplates
        open={isCollageTemplatesOpen}
        onOpenChange={setIsCollageTemplatesOpen}
        onLayoutSelect={(layout, mode) => {
          collageFrames.createCollage(layout, mode);
          setIsCollageTemplatesOpen(false);
        }}
      />

      {/* Mobile: 3D view and measurements, opened from the toolbar */}
      <Sheet open={isPreviewSheetOpen} onOpenChange={setIsPreviewSheetOpen}>
        <SheetContent side="bottom" className="h-[85vh] p-0 md:hidden">
          <SheetHeader className="p-4 border-b">
            <SheetTitle>Preview & Measurements</SheetTitle>
          </SheetHeader>

          <div className="h-full overflow-y-auto p-4 flex flex-col gap-4">
            <div className="h-[400px]">
              <ThreeDCanvas
                canvasData={fabricCanvas?.toDataURL({
                  format: "png",
                  quality: 0.8,
                  multiplier: 1,
                })}
                productType={activeMockupObject?.data?.productType}
              />
            </div>

            <Measurements
              onMeasurementsChange={onMeasurementsChange || (() => {})}
            />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};