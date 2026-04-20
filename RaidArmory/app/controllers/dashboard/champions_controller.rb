class Dashboard::ChampionsController < ApplicationController
  before_action :require_login
  before_action :set_user_champion, only: [:edit, :update, :destroy]

  def index
    @user_champions = current_user.user_champions.includes(:champion, :artifacts)
    @champions = Champion.order(:name)
  end

  def new
    @user_champion = current_user.user_champions.build
    @champions = Champion.order(:name)
  end

  def create
    @user_champion = current_user.user_champions.build(user_champion_params)
    if @user_champion.save
      redirect_to dashboard_champions_path, notice: "Champion added."
    else
      @champions = Champion.order(:name)
      render :new, status: :unprocessable_entity
    end
  end

  def edit
    @champions = Champion.order(:name)
  end

  def update
    if @user_champion.update(user_champion_params)
      redirect_to dashboard_champions_path, notice: "Champion updated."
    else
      render :edit, status: :unprocessable_entity
    end
  end

  def destroy
    @user_champion.destroy
    redirect_to dashboard_champions_path, notice: "Champion removed."
  end

  private

  def set_user_champion
    @user_champion = current_user.user_champions.find(params[:id])
  end

  def user_champion_params
    params.require(:user_champion).permit(
      :champion_id, :star_rank, :ascension_level, :level,
      :blessing_name, :blessing_level, masteries: {}
    )
  end
end
