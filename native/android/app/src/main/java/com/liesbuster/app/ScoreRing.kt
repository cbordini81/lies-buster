package com.liesbuster.app

import android.animation.ValueAnimator
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.view.View
import android.view.animation.DecelerateInterpolator

// The plate's ring.
//
// The score is not printed onto the pill — it FILLS it. The metal runs round the
// ring to the number the engine gave, and the number counts up with it, so the
// answer is seen landing rather than just appearing. A person watching a chat
// looks up and sees a ring close and a number arrive: that is a reading, and a
// flat line of text never felt like one.
//
// It draws only what it is told. It knows nothing about messages, and it cannot
// invent a score: settle() is given the engine's own number.
class ScoreRing(context: Context) : View(context) {

    // The groove the metal runs in: a shadow of the pill's own gold.
    private val track = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = px(3.5f)
        color = Color.parseColor("#5c3f12")
        strokeCap = Paint.Cap.ROUND
    }

    // The metal itself, dark against the gold so the fill is unmistakable.
    private val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeWidth = px(3.5f)
        color = Color.parseColor("#0a0a0a")
        strokeCap = Paint.Cap.ROUND
    }

    private val number = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.parseColor("#0a0a0a")
        textAlign = Paint.Align.CENTER
        textSize = px(12.5f)
        typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
    }

    private val box = RectF()
    private var shown = 0f
    private var run: ValueAnimator? = null

    init {
        alpha = 0f
    }

    // The answer arriving: the ring fills to the score and the number counts up
    // with it. Zero is a real answer too — a ring that stays open says plainly
    // that the message carried no markers.
    fun settle(score: Int) {
        run?.cancel()
        val target = score.coerceIn(0, 100).toFloat()
        val animator = ValueAnimator.ofFloat(0f, target)
        animator.duration = 640
        animator.interpolator = DecelerateInterpolator()
        animator.addUpdateListener { value ->
            shown = value.animatedValue as Float
            invalidate()
        }
        animator.start()
        run = animator
        animate().alpha(1f).setDuration(120).start()
    }

    // The number already known — a message read before this one, met again on a
    // drag. It is shown at once, with no request behind it and nothing to wait
    // for.
    fun settleNow(score: Int) {
        run?.cancel()
        shown = score.coerceIn(0, 100).toFloat()
        alpha = 1f
        invalidate()
    }

    // The alarm. A fraud message is not weighed on how it behaves — it is named
    // for what it is. The groove stays the pill's own gold and the metal runs red,
    // so the plate is read as a warning before a word of it is.
    fun alarm(on: Boolean) {
        val colour = Color.parseColor(if (on) "#8c1d1d" else "#0a0a0a")
        fill.color = colour
        number.color = colour
        invalidate()
    }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val size = px(42f).toInt()
        setMeasuredDimension(size, size)
    }

    override fun onDraw(canvas: Canvas) {
        val inset = track.strokeWidth / 2f
        box.set(inset, inset, width - inset, height - inset)
        canvas.drawArc(box, 0f, 360f, false, track)
        if (shown > 0f) canvas.drawArc(box, -90f, 360f * (shown / 100f), false, fill)
        val middle = height / 2f - (number.descent() + number.ascent()) / 2f
        canvas.drawText(shown.toInt().toString(), width / 2f, middle, number)
    }

    override fun onDetachedFromWindow() {
        run?.cancel()
        run = null
        super.onDetachedFromWindow()
    }

    private fun px(value: Float): Float = value * resources.displayMetrics.density
}