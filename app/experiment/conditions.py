"""Post-baseline condition order and its deterministic assignment.

Design (current, ``three_condition``)
    Initial BASELINE (standard crosshair) -> recommendation from that baseline only
    -> three post-baseline conditions tested by the same participant, in one of
       the six orders of C (Candidate: the selected recommended candidate),
       S (Standard: the baseline crosshair again) and R (Random: a candidate
       drawn at random from the candidates outside the recommended top N).

    Comparing Candidate with Random tests whether the recommendation score picks
    better crosshairs than chance; Standard separates practice from crosshair effects.

Assignment (``participant_sequence_latin_6x6``)
    Uses the participant's immutable creation sequence, which already drives
    the task-order rotation (``app.experiment.task_order``)::

        index = ((sequence - 1) + (sequence - 1) // 6) % 6   -> THREE_CONDITION_GROUPS[index]

    Every block of six consecutive participants contains each condition order
    once and each task order once; the pairing shifts by one every block, so 36
    participants contain every (task order, condition order) pair exactly once.
    Task order and condition order are therefore not confounded.

Legacy design (``two_condition``)
    Participants assigned before the Random condition existed keep their stored
    CS / SC order (``participant_sequence_alternating_crossed_6x2``); their
    evaluations run Candidate and Standard only. Stored assignments are never
    recomputed.

    Both are implementation/allocation methods (PLACEHOLDER), not claims that the
    method is scientifically superior; the final allocation is a research decision.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable

from app.data.models import Condition, ExperimentType
from app.utils.validators import ValidationError

CONDITION_ORDER_METHOD = "counterbalanced"
LEGACY_CONDITION_ASSIGNMENT_METHOD = "participant_sequence_alternating_crossed_6x2"
CONDITION_ASSIGNMENT_METHOD = "participant_sequence_latin_6x6"

_LETTERS = {"C": Condition.CANDIDATE, "S": Condition.STANDARD, "R": Condition.RANDOM}

LEGACY_CONDITION_ORDER_GROUPS: dict[str, tuple[Condition, ...]] = {
    "CS": (Condition.CANDIDATE, Condition.STANDARD),
    "SC": (Condition.STANDARD, Condition.CANDIDATE),
}
# Rotation order used by the 6x6 assignment (do not reorder: stored groups depend on it).
THREE_CONDITION_GROUPS: dict[str, tuple[Condition, ...]] = {
    code: tuple(_LETTERS[letter] for letter in code)
    for code in ("CSR", "CRS", "SCR", "SRC", "RCS", "RSC")
}
# Every group that may be stored (new participants only receive THREE_CONDITION_GROUPS).
CONDITION_ORDER_GROUPS: dict[str, tuple[Condition, ...]] = {
    **LEGACY_CONDITION_ORDER_GROUPS, **THREE_CONDITION_GROUPS,
}

# seed_group stored with every session: which seed family produced its target plan.
SEED_GROUPS = ("baseline", "standard", "candidate", "random", "practice", "familiarization")


@dataclass(frozen=True)
class ConditionOrderAssignment:
    group: str
    order: tuple[Condition, ...]
    method: str = CONDITION_ASSIGNMENT_METHOD

    @property
    def values(self) -> tuple[str, ...]:
        return tuple(str(condition) for condition in self.order)

    def position(self, condition: Condition | str) -> int:
        return self.order.index(Condition(condition)) + 1


def condition_order_for_sequence(sequence: int) -> ConditionOrderAssignment:
    """Deterministic three-condition group for a 1-based participant sequence (new participants)."""
    if sequence < 1:
        raise ValidationError("condition-order participant sequence must be >= 1")
    index = ((sequence - 1) + (sequence - 1) // 6) % 6
    group = tuple(THREE_CONDITION_GROUPS)[index]
    return ConditionOrderAssignment(group, THREE_CONDITION_GROUPS[group])


def legacy_condition_order_for_sequence(sequence: int) -> ConditionOrderAssignment:
    """CS/SC group of the earlier two-condition design (kept for reference and tests)."""
    if sequence < 1:
        raise ValidationError("condition-order participant sequence must be >= 1")
    index = ((sequence - 1) + (sequence - 1) // 6) % 2
    group = ("CS", "SC")[index]
    return ConditionOrderAssignment(group, LEGACY_CONDITION_ORDER_GROUPS[group],
                                    LEGACY_CONDITION_ASSIGNMENT_METHOD)


def parse_condition_order(values: Iterable[Condition | str]) -> tuple[Condition, ...]:
    order = tuple(Condition(value) for value in values)
    if order not in CONDITION_ORDER_GROUPS.values():
        raise ValidationError("condition order must be Candidate and Standard (optionally with Random), "
                              "each exactly once")
    return order


def validate_condition_order(group: str | None, values: Iterable[Condition | str] | None) -> tuple[Condition, ...]:
    if group is None or values is None:
        raise ValidationError("condition-order group and order must be stored together")
    order = parse_condition_order(values)
    if group not in CONDITION_ORDER_GROUPS or CONDITION_ORDER_GROUPS[group] != order:
        raise ValidationError(f"condition-order group {group!r} does not match the stored condition order")
    return order


def seed_group_for(condition: Condition | str, stage: str | None) -> str:
    """Seed family of a session: practice / familiarization blocks have their own seeds."""
    if stage in ("practice", "familiarization"):
        return str(stage)
    return str(Condition(condition))


def task_values() -> tuple[str, ...]:
    return tuple(str(task) for task in ExperimentType)
