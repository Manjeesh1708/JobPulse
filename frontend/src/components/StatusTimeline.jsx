import React from "react";

const STEPS = ["Applied", "Shortlisted", "Interviewing", "Offered", "Rejected"];

const StatusTimeline = ({ status }) => {
    const isRejected = status === "Rejected";
    const activeIndex = isRejected
        ? STEPS.indexOf("Rejected")
        : STEPS.indexOf(status);

    const progressSteps = isRejected ? STEPS.length - 1 : activeIndex;
    const progressWidth = `${(progressSteps / (STEPS.length - 1)) * 100}%`;

    return (
        <div className="timeline-stepper">
            <div className="timeline-progress-line" style={{ width: progressWidth }} />
            {STEPS.map((step, index) => {
                const isCompleted = !isRejected && index < activeIndex;
                const isActive = index === activeIndex;
                const isRejectedStep = isRejected && step === "Rejected";

                let className = "timeline-step";
                if (isCompleted) className += " completed";
                if (isActive || isRejectedStep) className += " active";

                return (
                    <div key={step} className={className}>
                        <div className="step-node">
                            {isCompleted ? "✓" : index + 1}
                        </div>
                        <span className="step-label">{step}</span>
                    </div>
                );
            })}
        </div>
    );
};

export default StatusTimeline;
