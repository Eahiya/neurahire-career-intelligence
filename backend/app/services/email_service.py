import logging
import resend
from app.config import settings

logger = logging.getLogger("neurahire.email")


def _configured() -> bool:
    return bool(settings.RESEND_API_KEY)


def send_password_reset(to_email: str, reset_link: str) -> bool:
    if not _configured():
        logger.warning("RESEND_API_KEY not set — password-reset email not sent")
        return False

    resend.api_key = settings.RESEND_API_KEY
    try:
        resend.Emails.send({
            "from": settings.EMAIL_FROM,
            "to": [to_email],
            "subject": "Reset your NeuraHire password",
            "html": (
                f"<div style='font-family:Inter,sans-serif;max-width:480px;margin:0 auto;padding:32px'>"
                f"<h2 style='color:#6366f1'>NeuraHire</h2>"
                f"<p>You requested a password reset. Click below to choose a new password:</p>"
                f"<a href='{reset_link}' style='display:inline-block;padding:12px 28px;"
                f"background:#6366f1;color:#fff;border-radius:9999px;text-decoration:none;"
                f"font-weight:600;margin:24px 0'>Reset Password</a>"
                f"<p style='color:#888;font-size:13px'>This link expires in 15 minutes. "
                f"If you didn't request this, ignore this email.</p>"
                f"</div>"
            ),
        })
        logger.info(f"Password-reset email sent to {to_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send password-reset email: {e}")
        return False


def send_contact_message(name: str, email: str, message: str) -> bool:
    if not _configured():
        logger.warning("RESEND_API_KEY not set — contact message not sent")
        return False

    resend.api_key = settings.RESEND_API_KEY
    try:
        resend.Emails.send({
            "from": settings.EMAIL_FROM,
            "to": [settings.CONTACT_EMAIL],
            "reply_to": email,
            "subject": f"[NeuraHire Contact] Message from {name}",
            "html": (
                f"<div style='font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px'>"
                f"<h3 style='color:#6366f1'>New Contact Form Submission</h3>"
                f"<p><strong>Name:</strong> {name}</p>"
                f"<p><strong>Email:</strong> {email}</p>"
                f"<hr style='border:none;border-top:1px solid #e5e7eb;margin:16px 0'>"
                f"<p>{message}</p>"
                f"</div>"
            ),
        })
        logger.info(f"Contact message forwarded from {email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send contact message: {e}")
        return False
