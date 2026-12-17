// The UA focus-visible heuristic is diagnostic only; actual focused controls must show a ring.
export function focusRingFailures(state,expectedIndex,expectedCount){
  const failures=[];
  if(state.inside!==true||state.focused!==true)failures.push("focus escaped or not active");
  if(state.count!==expectedCount||state.index!==expectedIndex)failures.push("incorrect tab order or candidate count");
  if(state.visible!==true||!Number.isFinite(state.opacity)||state.opacity!==1)failures.push("focused control not fully visible");
  if(state.outline!=="solid"||!Number.isFinite(state.outlineWidth)||state.outlineWidth<3)failures.push("missing three-pixel solid outline");
  if(!Number.isFinite(state.outlineContrast)||state.outlineContrast<3)failures.push("insufficient outline contrast");
  return failures;
}
