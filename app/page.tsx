"use client"

import { useState } from "react"
import { useTheme } from "next-themes"
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Textarea } from "@/components/ui/textarea"
import { Plus, X, Pencil, Sun, Moon, MoreVertical, GripVertical, Trash2, LogIn } from "lucide-react"
import Link from "next/link"

type MemoColor = "yellow" | "pink" | "green"
type MemoCategory = "todo" | "idea" | "other"

interface Memo {
  id: number
  text: string
  color: MemoColor
  category: MemoCategory
  isDeleting?: boolean
}

const categoryLabels: Record<MemoCategory, string> = {
  todo: "할 일",
  idea: "아이디어",
  other: "기타",
}

const categories: MemoCategory[] = ["todo", "idea", "other"]

const colorStyles: Record<MemoColor, { bg: string; tape: string; text: string; fold: string; buttonHover: string }> = {
  yellow: {
    bg: "bg-yellow-300",
    tape: "bg-yellow-100/70",
    text: "text-yellow-900",
    fold: "border-b-yellow-400",
    buttonHover: "text-yellow-700 hover:bg-yellow-400/50",
  },
  pink: {
    bg: "bg-pink-300",
    tape: "bg-pink-100/70",
    text: "text-pink-900",
    fold: "border-b-pink-400",
    buttonHover: "text-pink-700 hover:bg-pink-400/50",
  },
  green: {
    bg: "bg-emerald-300",
    tape: "bg-emerald-100/70",
    text: "text-emerald-900",
    fold: "border-b-emerald-400",
    buttonHover: "text-emerald-700 hover:bg-emerald-400/50",
  },
}

const colors: MemoColor[] = ["yellow", "pink", "green"]

interface SortableMemoProps {
  memo: Memo
  index: number
  onDelete: (id: number) => void
  onEdit: (memo: Memo) => void
}

function SortableMemo({ memo, index, onDelete, onEdit }: SortableMemoProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: memo.id })

  const styles = colorStyles[memo.color]

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative transition-all duration-300 ease-out hover:scale-105 hover:z-10 ${
        memo.isDeleting 
          ? "scale-75 opacity-0 -translate-y-4" 
          : "scale-100 opacity-100 translate-y-0"
      } ${isDragging ? "opacity-80 scale-105" : ""}`}
    >
      {/* Post-it Note */}
      <div 
        className={`relative min-h-[130px] ${styles.bg} p-3 pt-6 shadow-[2px_3px_8px_rgba(0,0,0,0.15),_-1px_-1px_2px_rgba(0,0,0,0.05)] transition-all duration-300 ease-out group-hover:-translate-y-2 group-hover:shadow-[4px_8px_16px_rgba(0,0,0,0.25)] ${isDragging ? "shadow-2xl" : ""}`}
        style={{
          transform: isDragging ? undefined : `rotate(${(index % 2 === 0 ? 1 : -1) * (1 + (index % 3))}deg)`,
        }}
      >
        {/* Sticky tape effect */}
        <div className={`absolute -top-2 left-1/2 h-5 w-12 -translate-x-1/2 ${styles.tape} shadow-sm`} />
        
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className={`absolute left-1 top-1 cursor-grab rounded p-0.5 ${styles.buttonHover} opacity-0 transition-all duration-200 group-hover:opacity-100 active:cursor-grabbing`}
          aria-label="드래그하여 이동"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        
        {/* Dropdown menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={`absolute right-1 top-1 rounded-full p-0.5 ${styles.buttonHover} opacity-0 transition-all duration-200 group-hover:opacity-100`}
              aria-label="메모 옵션"
            >
              <MoreVertical className="h-3.5 w-3.5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-32">
            <DropdownMenuItem onClick={() => onEdit(memo)} className="gap-2">
              <Pencil className="h-4 w-4" />
              편집
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => onDelete(memo.id)} 
              className="gap-2 text-destructive focus:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
              삭제
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        
        {/* Category badge */}
        <span className={`mb-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-medium ${styles.text} bg-black/10`}>
          {categoryLabels[memo.category]}
        </span>
        
        {/* Memo content */}
        <p className={`whitespace-pre-wrap break-words text-xs leading-relaxed ${styles.text}`}>
          {memo.text}
        </p>
        
        {/* Bottom fold effect */}
        <div className={`absolute bottom-0 right-0 h-0 w-0 border-b-[10px] border-l-[10px] ${styles.fold} border-l-transparent`} />
      </div>
    </div>
  )
}

export default function MemoApp() {
  const { theme, setTheme } = useTheme()
  const [memos, setMemos] = useState<Memo[]>([])
  const [inputText, setInputText] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<MemoCategory>("todo")
  const [filterCategory, setFilterCategory] = useState<MemoCategory | "all">("all")
  const [editingMemo, setEditingMemo] = useState<Memo | null>(null)
  const [editText, setEditText] = useState("")

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      setMemos((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id)
        const newIndex = items.findIndex((item) => item.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  const getRandomColor = (): MemoColor => {
    return colors[Math.floor(Math.random() * colors.length)]
  }

  const addMemo = () => {
    if (inputText.trim() === "") return
    
    const newMemo: Memo = {
      id: Date.now(),
      text: inputText.trim(),
      color: getRandomColor(),
      category: selectedCategory,
    }
    
    setMemos([...memos, newMemo])
    setInputText("")
  }

  const filteredMemos = filterCategory === "all" 
    ? memos 
    : memos.filter((memo) => memo.category === filterCategory)

  const deleteMemo = (id: number) => {
    // Mark memo as deleting to trigger animation
    setMemos(memos.map((memo) => 
      memo.id === id ? { ...memo, isDeleting: true } : memo
    ))
    
    // Remove after animation completes
    setTimeout(() => {
      setMemos((prev) => prev.filter((memo) => memo.id !== id))
    }, 300)
  }

  const openEditDialog = (memo: Memo) => {
    setEditingMemo(memo)
    setEditText(memo.text)
  }

  const saveEdit = () => {
    if (!editingMemo || editText.trim() === "") return
    
    setMemos(memos.map((memo) =>
      memo.id === editingMemo.id ? { ...memo, text: editText.trim() } : memo
    ))
    setEditingMemo(null)
    setEditText("")
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      addMemo()
    }
  }

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold text-foreground">Sticky Memo</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              className="rounded-full"
              aria-label="테마 변경"
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
            <Button asChild className="gap-2 bg-blue-600 hover:bg-blue-700 text-white">
              <Link href="/login">
                <LogIn className="h-4 w-4" />
                로그인
              </Link>
            </Button>
          </div>
        </div>
        
        {/* Input Section */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <Input
            type="text"
            placeholder="메모를 입력하세요..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-1"
          />
          <Select value={selectedCategory} onValueChange={(value: MemoCategory) => setSelectedCategory(value)}>
            <SelectTrigger className="w-full sm:w-[140px]">
              <SelectValue placeholder="카테고리" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {categoryLabels[cat]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={addMemo} className="gap-2 bg-green-600 hover:bg-green-700 text-white">
            <Plus className="h-4 w-4" />
            추가
          </Button>
        </div>

        {/* Filter Section */}
        <div className="mb-6 flex items-center gap-3">
          <span className="text-sm text-muted-foreground">필터:</span>
          <Select value={filterCategory} onValueChange={(value: MemoCategory | "all") => setFilterCategory(value)}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="전체" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">전체</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {categoryLabels[cat]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Memos Grid */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={filteredMemos.map((m) => m.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {filteredMemos.map((memo, index) => (
                <SortableMemo
                  key={memo.id}
                  memo={memo}
                  index={index}
                  onDelete={deleteMemo}
                  onEdit={openEditDialog}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {/* Empty State */}
        {filteredMemos.length === 0 && (
          <div className="mt-12 text-center text-muted-foreground">
            {memos.length === 0 ? (
              <>
                <p>아직 메모가 없습니다.</p>
                <p className="text-sm">위 입력창에 메모를 작성하고 추가 버튼을 눌러주세요.</p>
              </>
            ) : (
              <p>해당 카테고리에 메모가 없습니다.</p>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
